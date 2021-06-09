const pool = require('../config/db');
const helperService = require('../services/helperService')
const responseMsg = require('../helper/response')

exports.followUser = async (userRelation) => {
	let { related_id, relating_id } = userRelation;
	if(relating_id === related_id) return responseMsg().CANNOT_FOLLOW_USER
	const userRes = await helperService.getByField('user', 'id', relating_id, 'User', ['id'])
	if(userRes.error) return userRes;

	const isBlocked = await getUserRelation(related_id, relating_id, 'block');
	if(isBlocked.error) return isBlocked;
	if(isBlocked.data.length > 0) return responseMsg().CANNOT_FOLLOW_USER

	const hasBlocked = await getUserRelation(relating_id, related_id, 'block');
	if(hasBlocked.error) return hasBlocked;
	if(hasBlocked.data.length > 0) return responseMsg().CANNOT_FOLLOW_USER

	const isFollowed = await getUserRelation(related_id, relating_id, 'follow');
	if(isFollowed.error) return isFollowed;
	if(isFollowed.data.length > 0) return responseMsg().USER_ALREADY_FOLLOWED

	const followRes = await helperService.singleInsert('user_relation', userRelation)
	if(followRes.error) return followRes;

	return { ...responseMsg().USER_FOLLOWED_SUCCESSFUL, user_id: relating_id }
}

exports.unfollowUser = async (authUserId, userId) => {
	if(userId === authUserId) return responseMsg().CANNOT_UNFOLLOW_USER

	const isFollowed = await getUserRelation(authUserId, userId, 'follow');
	if(isFollowed.error) return isFollowed;
	if(isFollowed.data.length === 0) return responseMsg().CANNOT_UNFOLLOW_USER

	const query = 'WHERE related_id = ? AND relating_id = ?'
	const unfollowRes = await helperService.deleteByQuery('user_relation', query, [authUserId, userId])
	if(unfollowRes.error) return unfollowRes;

	return { ...responseMsg().USER_UNFOLLOWED_SUCCESSFUL, user_id: userId }
}

exports.getMyFollowers = async (userId, limit, offset) => {
  try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.relating_id IS NOT NULL, 1, 0) as is_following FROM user_relation ur
                  LEFT JOIN user u ON u.id = ur.related_id
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE related_id = ? AND type = 'follow'
									) following ON following.relating_id = u.id
                  WHERE ur.relating_id = ? AND ur.type = 'follow'
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;

									SELECT COUNT(*) as total_count FROM user_relation ur
                  LEFT JOIN user u ON u.id = ur.related_id
                  LEFT JOIN person p ON p.user_id = u.id
                  WHERE ur.relating_id = ? AND ur.type = 'follow'
									ORDER BY p.first_name ASC, p.last_name ASC;`
		//AND u.id NOT IN (SELECT relating_id FROM user_relation WHERE relating_id = u.id AND related_id = ?)
		const data = await pool.query(query, [userId, userId, limit, offset, userId])
    return { status: 200, data: data[0], total_count: data[1][0].total_count, count: data[0].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getMyFollowing = async (userId, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.relating_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.related_id = ? AND ur.type = 'follow'
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;
									
									SELECT COUNT(*) as total_count FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.relating_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.related_id = ? AND ur.type = 'follow'
									ORDER BY p.first_name ASC, p.last_name ASC;`
		// AND u.id NOT IN ( SELECT related_id FROM user_relation WHERE relating_id = ? AND related_id = u.id )
		const data = await pool.query(query, [userId, limit, offset, userId])
  	return { status: 200, data: data[0], total_count: data[1][0].total_count, count: data[0].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getMyFriends = async (userId, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.relating_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.related_id = ? AND type = 'follow' AND u.id IN (
										SELECT related_id FROM user_relation
										WHERE relating_id = ? AND related_id = u.id AND type = 'follow'
									)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;

									SELECT COUNT(*) as total_count FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.relating_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.related_id = ? AND type = 'follow' AND u.id IN (
										SELECT related_id FROM user_relation
										WHERE relating_id = ? AND related_id = u.id AND type = 'follow'
									)
									ORDER BY p.first_name ASC, p.last_name ASC;`
		const data = await pool.query(query, [userId, userId, limit, offset, userId, userId])
  	return { status: 200, data: data[0], total_count: data[1][0].total_count, count: data[0].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.searchMyFollower = async (authUserId, keyword, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.relating_id IS NOT NULL, 1,0) as is_following FROM person p
									LEFT JOIN user u ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE related_id = ? AND type = 'follow'
									) following ON following.relating_id = u.id
									WHERE (p.first_name LIKE '%${keyword}%' OR p.last_name LIKE '%${keyword}%' OR u.bib_number = ?) AND u.id IN (
										SELECT related_id FROM user_relation WHERE relating_id = ? AND type = 'follow'
									)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;`
		const data = await pool.query(query, [authUserId, keyword, authUserId, limit, offset])
		return { status: 200, data, count: data.length }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.searchMyFollowing = async (authUserId, keyword, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url FROM person p
									LEFT JOIN user u ON p.user_id = u.id
									WHERE (p.first_name LIKE '%${keyword}%' OR p.last_name LIKE '%${keyword}%' OR u.bib_number = ?) AND u.id IN (
										SELECT relating_id FROM user_relation WHERE related_id = ? AND type = 'follow'
									)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;`
		const data = await pool.query(query, [keyword, authUserId, limit, offset])
		return { status: 200, data, count: data.length }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.searchMyFriend = async (authUserId, keyword, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.relating_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.related_id = ? AND ur.type = 'follow' AND ur.relating_id IN (
										SELECT related_id FROM user_relation
										WHERE relating_id = ? AND related_id = u.id AND type = 'follow'
									) AND (p.first_name LIKE '%${keyword}%' OR p.last_name LIKE '%${keyword}%' OR u.bib_number = ?)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;`
		const data = await pool.query(query, [authUserId, authUserId, keyword, limit, offset])
		return { status: 200, data, count: data.length }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.getUserFollowers = async (userId, authUserId, limit, offset) => {
  try {
		const query = `SET @authUser:= ?, @otherUser:= ?;
									SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url, IF(following.relating_id IS NOT NULL, 1, 0) as is_following,
										IF(ur.related_id = @authUser, 1, 0) as is_me FROM user_relation ur
                  LEFT JOIN user u ON u.id = ur.related_id
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE related_id = @authUser AND type = 'follow'
									) following ON following.relating_id = u.id
                  WHERE ur.relating_id = @otherUser AND ur.type = 'follow' AND u.id NOT IN (
										SELECT related_id FROM user_relation
										WHERE relating_id = @authUser AND type = 'block'
									) AND u.id NOT IN (
										SELECT relating_id FROM user_relation
										WHERE related_id = @authUser AND type = 'block'
									)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;

									SELECT COUNT(*) as total_count FROM user_relation ur
                  LEFT JOIN user u ON u.id = ur.related_id
                  LEFT JOIN person p ON p.user_id = u.id
                  WHERE ur.relating_id = @otherUser AND ur.type = 'follow'
									ORDER BY p.first_name ASC, p.last_name ASC;`
		//AND u.id NOT IN (SELECT relating_id FROM user_relation WHERE relating_id = u.id AND related_id = ?)
		const data = await pool.query(query, [authUserId, userId, limit, offset])
    return { status: 200, data: data[1], total_count: data[2][0].total_count, count: data[1].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getUserFollowing = async (userId, authUserId, limit, offset) => {
	try {
		const query = `SET @authUser:= ?, @otherUser:= ?;
									SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.relating_id IS NOT NULL, 1, 0) as is_following,
										IF(ur.relating_id = @authUser, 1, 0) as is_me FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.relating_id
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE related_id = @authUser AND type = 'follow'
									) following ON following.relating_id = u.id
									WHERE ur.related_id = @otherUser AND ur.type = 'follow' AND u.id NOT IN (
										SELECT related_id FROM user_relation
										WHERE relating_id = @authUser AND type = 'block'
									) AND u.id NOT IN (
										SELECT relating_id FROM user_relation
										WHERE related_id = @authUser AND type = 'block'
									)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;
									
									SELECT COUNT(*) as total_count FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.relating_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.related_id = @otherUser AND ur.type = 'follow'
									ORDER BY p.first_name ASC, p.last_name ASC;`
		// AND u.id NOT IN ( SELECT related_id FROM user_relation WHERE relating_id = ? AND related_id = u.id )
		const data = await pool.query(query, [authUserId, userId, limit, offset])
  	return { status: 200, data: data[1], total_count: data[2][0].total_count, count: data[1].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getUserFriends = async (userId, authUserId, limit, offset) => {
	try {
		const query = `SET @authUser:= ?, @otherUser:= ?;
									SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.relating_id IS NOT NULL, 1, 0) as is_following,
										IF(ur.relating_id = @authUser, 1, 0) as is_me FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.relating_id
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE related_id = @authUser AND type = 'follow'
									) following ON following.relating_id = u.id
									WHERE ur.related_id = @otherUser AND ur.type = 'follow' AND u.id IN (
										SELECT related_id FROM user_relation
										WHERE relating_id = @otherUser AND related_id = u.id AND type = 'follow'
									) AND u.id NOT IN (
										SELECT related_id FROM user_relation
										WHERE relating_id = @authUser AND type = 'block'
									) AND u.id NOT IN (
										SELECT relating_id FROM user_relation
										WHERE related_id = @authUser AND type = 'block'
									)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;
									
									SELECT COUNT(*) as total_count FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.relating_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.related_id = @otherUser AND ur.type = 'follow' AND u.id IN (
										SELECT related_id FROM user_relation
										WHERE relating_id = @otherUser AND related_id = u.id AND type = 'follow'
									)
									ORDER BY p.first_name ASC, p.last_name ASC;`
		const data = await pool.query(query, [authUserId, userId, limit, offset])
  	return { status: 200, data: data[1], total_count: data[2][0].total_count, count: data[1].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.searchUserFollower = async (userId, authUserId, keyword, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.relating_id IS NOT NULL, 1,0) as is_following,
										IF(u.id = ?, 1, 0) as is_me FROM person p
									LEFT JOIN user u ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE related_id = ? AND type = 'follow'
									) following ON following.relating_id = u.id
									WHERE (p.first_name LIKE '%${keyword}%' OR p.last_name LIKE '%${keyword}%' OR u.bib_number = ?) AND u.id IN (
										SELECT related_id FROM user_relation WHERE relating_id = ? AND type = 'follow'
									)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;`
		const data = await pool.query(query, [authUserId, authUserId, keyword, userId, limit, offset])
		return { status: 200, data, count: data.length }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.searchUserFollowing = async (userId, authUserId, keyword, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.relating_id IS NOT NULL, 1,0) as is_following,
										IF(u.id = ?, 1, 0) as is_me FROM person p
									LEFT JOIN user u ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE related_id = ? AND type = 'follow'
									) following ON following.relating_id = u.id
									WHERE (p.first_name LIKE '%${keyword}%' OR p.last_name LIKE '%${keyword}%' OR u.bib_number = ?) AND u.id IN (
										SELECT relating_id FROM user_relation WHERE related_id = ? AND type = 'follow'
									)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;`
		const data = await pool.query(query, [authUserId, authUserId, keyword, userId, limit, offset])
		return { status: 200, data, count: data.length }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.searchUserFriend = async (userId, authUserId, keyword, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.relating_id IS NOT NULL, 1,0) as is_following,
										IF(u.id = ?, 1, 0) as is_me FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.relating_id
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE related_id = ? AND type = 'follow'
									) following ON following.relating_id = u.id
									WHERE ur.related_id = ? AND ur.type = 'follow' AND ur.relating_id IN (
										SELECT related_id FROM user_relation
										WHERE relating_id = ? AND related_id = u.id AND type = 'follow'
									) AND (p.first_name LIKE '%${keyword}%' OR p.last_name LIKE '%${keyword}%' OR u.bib_number = ?)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;`
		const data = await pool.query(query, [authUserId, authUserId, userId, userId, keyword, limit, offset])
		return { status: 200, data, count: data.length }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.getMyRanking = async (userId, limit, offset, filters) => {
	if(filters.scope === 'friends') return await getFriendsRanking(userId, limit, offset, filters)
	return await getGlobalRanking(userId, limit, offset, filters)
}

exports.searchUser = async (authUserId, keyword, limit, offset) => {
	try {
		const query = `SET @authUser = ?;
									SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(ur.relating_id IS NOT NULL, 1,0) as is_following,
										IF(u.id = @authUser, 1,0) as is_me FROM person p
									LEFT JOIN user u ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE related_id = @authUser AND type = 'follow'
									) ur ON ur.relating_id = u.id
									WHERE u.role = 'user' AND u.id NOT IN (
										SELECT related_id FROM user_relation
										WHERE relating_id = @authUser AND type = 'block'
									) AND u.id NOT IN (
										SELECT relating_id FROM user_relation
										WHERE related_id = @authUser AND type = 'block'
									)
									AND (first_name LIKE '%${keyword}%' OR last_name LIKE '%${keyword}%' OR bib_number = ?)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;`
		const data = await pool.query(query, [authUserId, keyword, limit, offset])
		return { status: 200, data: data[1], count: data[1].length }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.blockUser = async (userRelation) => {
	let { related_id, relating_id } = userRelation;
	if(relating_id === related_id) return responseMsg().CANNOT_BLOCK_USER
	const userRes = await helperService.getByField('user', 'id', relating_id, 'User')
	if(userRes.error) return userRes

	const isBlocked = await getUserRelation(related_id, relating_id, 'block');
	if(isBlocked.error) return isBlocked;
	if(isBlocked.data.length > 0) return responseMsg().USER_ALREADY_BLOCKED

	const query = 'WHERE (relating_id = ? AND related_id = ?) OR (relating_id = ? AND related_id = ?)'
	const values = [relating_id, related_id, related_id, relating_id]
	const deleteRel = await helperService.deleteByQuery('user_relation', query, values)
	if(deleteRel.error) return deleteRel;

	const followRes = await helperService.singleInsert('user_relation', userRelation)
	if(followRes.error) return followRes;

	return { ...responseMsg().USER_BLOCKED_SUCCESSFUL, user_id: relating_id }
}

exports.unblockUser = async (authUserId, userId) => {
	if(userId === authUserId) return responseMsg().CANNOT_UNBLOCK_USER

	const isBlocked = await getUserRelation(authUserId, userId, 'block');
	if(isBlocked.error) return isBlocked;
	if(isBlocked.data.length === 0) return responseMsg().CANNOT_UNBLOCK_USER

	const query = 'WHERE related_id = ? AND relating_id = ?'
	const unblockRes = await helperService.deleteByQuery('user_relation', query, [authUserId, userId])
	if(unblockRes.error) return unblockRes;

	return { ...responseMsg().USER_UNBLOCKED_SUCCESSFUL, user_id: userId }
}

exports.getBlacklist = async (authUserId, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.relating_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.related_id = ? AND ur.type = 'block'
									ORDER BY ur.created_at DESC LIMIT ? OFFSET ?`
		const data = await pool.query(query, [authUserId, limit, offset])
		return { status: 200, data }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

const getGlobalRanking = async (userId, limit, offset, filters) => {
	let currentYear = new Date().getFullYear();
	let { category, gender, activity_type } = filters;

	const fields = {
    pacing: activity_type === 'run' ? 'run_pacing' : 'ride_pacing',
    distance: activity_type === 'run' ? 'run_distance' : 'ride_distance'
  }

	let sort = category === 'pacing' ? `s.${fields.pacing} IS NULL, s.${fields.pacing} ASC` : `s.${fields.distance} DESC`
	let filter = gender ? `WHERE p.gender = '${gender}' AND u.role = 'user'` : `WHERE u.role = 'user'`
  try{
		const query = `SET @user_id := ?;
									SELECT RANK() OVER w AS 'rank', u.id, u.bib_number,
										COALESCE(s.${fields.distance}, 0) as distance, s.${fields.pacing} as pacing,
										p.avatar_url, p.first_name, p.last_name, IF(u.id = @user_id, 1, 0) AS is_me FROM user u
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN sprint_stats s ON s.user_id = u.id  AND s.year = ${currentYear}
									${filter} WINDOW w AS (ORDER BY ${sort}, p.created_at ASC) LIMIT ? OFFSET ?;

									SELECT * FROM (
										SELECT RANK() OVER w AS 'rank', u.id, u.bib_number,
										COALESCE(s.${fields.distance}, 0) as distance, s.${fields.pacing} as pacing,
										p.avatar_url, p.first_name, p.last_name, IF(u.id = @user_id, 1, 0) AS is_me FROM user u
										LEFT JOIN person p ON p.user_id = u.id
										LEFT JOIN sprint_stats s ON s.user_id = u.id AND s.year = ${currentYear}
										${filter} WINDOW w AS (ORDER BY ${sort}, p.created_at ASC)
									) ranking WHERE id = @user_id;`
		const data = await pool.query(query, [userId, limit, offset])
		return { status: 200, my_rank: data[2][0], data: data[1], count: data[1].length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getFriendsRanking = async (authUserId, limit, offset, filters) => {
	let currentYear = new Date().getFullYear();
	let { category, gender, activity_type } = filters;
	const fields = {
    pacing: activity_type === 'run' ? 'run_pacing' : 'ride_pacing',
    distance: activity_type === 'run' ? 'run_distance' : 'ride_distance'
  }

	let sort = category === 'pacing' ? `s.${fields.pacing} IS NULL, s.${fields.pacing} ASC` : `s.${fields.distance} DESC`
	let filter = gender ? `AND p.gender = '${gender}' AND u.role = 'user'` : `AND u.role = 'user'`
	try {
		const query = `SET @user_id = ?;
									SELECT RANK() OVER w AS 'rank', u.id, u.bib_number,
										COALESCE(s.${fields.distance}, 0) as distance, s.${fields.pacing} as pacing,
										p.avatar_url, p.first_name, p.last_name, IF(u.id = @user_id, 1, 0) AS is_me FROM user u
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN sprint_stats s ON s.user_id = u.id AND s.year = ${currentYear}
									WHERE (
										u.id = @user_id OR (
											u.id IN (
												SELECT related_id FROM user_relation WHERE relating_id = @user_id AND type = 'follow'
											) AND u.id IN (
												SELECT relating_id FROM user_relation WHERE related_id = @user_id AND type = 'follow'
											)
										)
									) ${filter}
									WINDOW w AS (ORDER BY ${sort}, p.created_at ASC) LIMIT ? OFFSET ?;

									SELECT * FROM (
										SELECT RANK() OVER w AS 'rank', u.id, u.bib_number,
											COALESCE(s.${fields.distance}, 0) as distance, s.${fields.pacing} as pacing,
											p.avatar_url, p.first_name, p.last_name, IF(u.id = @user_id, 1, 0) AS is_me FROM user u
										LEFT JOIN person p ON p.user_id = u.id
										LEFT JOIN sprint_stats s ON s.user_id = u.id AND s.year = ${currentYear}
										WHERE (
											u.id = @user_id OR (
												u.id IN (
													SELECT related_id FROM user_relation WHERE relating_id = @user_id AND type = 'follow'
												) AND u.id IN (
													SELECT relating_id FROM user_relation WHERE related_id = @user_id AND type = 'follow'
												)
											)
										) ${filter}
										WINDOW w AS (ORDER BY ${sort}, p.created_at ASC)
									) ranking WHERE id = @user_id;`
		const data = await pool.query(query, [authUserId, limit, offset])
		return { status: 200, my_rank: data[2][0], data: data[1], count: data[1].length, }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

const getUserRelation = async (related, relating, type)  => {
	try {
		const query = 'SELECT * FROM user_relation WHERE related_id = ? AND relating_id = ? AND type = ?'
		const data = await pool.query(query, [related, relating, type])
		return { status: 200, data }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}
