const pool = require('../config/db');
const helperService = require('./helperService')
const responseMsg = require('../helper/response')

exports.followUser = async (userRelation) => {
	let { follower_id, user_id } = userRelation;
	if(user_id === follower_id) return responseMsg().ERROR_FOLLOWING_SELF
	const userRes = await helperService.getByField('user', 'id', user_id, 'User')
	if(userRes.error) return userRes;

	const isFollowed = await getUserRelation(follower_id, user_id);
	if(isFollowed.error) return isFollowed;
	if(isFollowed.data.length > 0) return responseMsg().USER_ALREADY_FOLLOWED

	const followRes = await helperService.singleInsert('user_relation', userRelation)
	if(followRes.error) return followRes;
	
	return responseMsg().USER_FOLLOWED_SUCCESSFUL
}

exports.unfollowUser = async (followerId, userId) => {
	if(userId === followerId) return responseMsg().ERROR_UNFOLLOWING_SELF

	const isFollowed = await getUserRelation(followerId, userId);
	if(isFollowed.error) return isFollowed;
	if(isFollowed.data.length === 0) return responseMsg().ERROR_NOT_FOLLOWED

	const query = 'WHERE follower_id = ? AND user_id = ?'
	const unfollowRes = await helperService.deleteByQuery('user_relation', query, [followerId, userId])
	if(unfollowRes.error) return unfollowRes;

	return responseMsg().USER_UNFOLLOWED_SUCCESSFUL
}

exports.getMyFollowers = async (userId, limit, offset) => {
  try {
    const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url, IF(following.user_id IS NOT NULL, 1, 0) as is_following FROM user_relation ur
                  LEFT JOIN user u ON u.id = ur.follower_id
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE follower_id = ?
									) following ON following.user_id = u.id
                  WHERE ur.user_id = ?
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;

									SELECT COUNT(*) as total_count FROM user_relation ur
                  LEFT JOIN user u ON u.id = ur.follower_id
                  LEFT JOIN person p ON p.user_id = u.id
                  WHERE ur.user_id = ?
									ORDER BY p.first_name ASC, p.last_name ASC;`
		//AND u.id NOT IN (SELECT user_id FROM user_relation WHERE user_id = u.id AND follower_id = ?)
		const data = await pool.query(query, [userId, userId, limit, offset, userId])
    return { status: 200, data: data[0], total_count: data[1][0].total_count, count: data[0].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getMyFollowing = async (userId, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.user_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.follower_id = ?
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;
									
									SELECT COUNT(*) as total_count FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.user_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.follower_id = ?
									ORDER BY p.first_name ASC, p.last_name ASC;`
		// AND u.id NOT IN ( SELECT follower_id FROM user_relation WHERE user_id = ? AND follower_id = u.id )
		const data = await pool.query(query, [userId, limit, offset, userId])
  	return { status: 200, data: data[0], total_count: data[1][0].total_count, count: data[0].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getMyFriends = async (userId, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.user_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.follower_id = ? AND u.id IN (
										SELECT follower_id FROM user_relation WHERE user_id = ? AND follower_id = u.id
									)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;
									
									SELECT COUNT(*) as total_count FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.user_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.follower_id = ? AND u.id IN (
										SELECT follower_id FROM user_relation WHERE user_id = ? AND follower_id = u.id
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
										IF(following.user_id IS NOT NULL, 1,0) as is_following FROM person p
									LEFT JOIN user u ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE follower_id = ?
									) following ON following.user_id = u.id
									WHERE (p.first_name LIKE '%${keyword}%' OR p.last_name LIKE '%${keyword}%' OR u.bib_number = ?) AND u.id IN (
										SELECT follower_id FROM user_relation WHERE user_id = ?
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
										SELECT user_id FROM user_relation WHERE follower_id = ?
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
									LEFT JOIN user u ON u.id = ur.user_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.follower_id = ? AND ur.user_id IN (
										SELECT follower_id FROM user_relation WHERE user_id = ? AND follower_id = u.id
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
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url, IF(following.user_id IS NOT NULL, 1, 0) as is_following,
										IF(ur.follower_id = ?, 1, 0) as is_me FROM user_relation ur
                  LEFT JOIN user u ON u.id = ur.follower_id
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE follower_id = ?
									) following ON following.user_id = u.id
                  WHERE ur.user_id = ?
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;

									SELECT COUNT(*) as total_count FROM user_relation ur
                  LEFT JOIN user u ON u.id = ur.follower_id
                  LEFT JOIN person p ON p.user_id = u.id
                  WHERE ur.user_id = ?
									ORDER BY p.first_name ASC, p.last_name ASC;`
		//AND u.id NOT IN (SELECT user_id FROM user_relation WHERE user_id = u.id AND follower_id = ?)
		const data = await pool.query(query, [authUserId, authUserId, userId, limit, offset, userId])
    return { status: 200, data: data[0], total_count: data[1][0].total_count, count: data[0].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getUserFollowing = async (userId, authUserId, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.user_id IS NOT NULL, 1, 0) as is_following,
										IF(ur.user_id = ?, 1, 0) as is_me FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.user_id
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE follower_id = ?
									) following ON following.user_id = u.id
									WHERE ur.follower_id = ?
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;
									
									SELECT COUNT(*) as total_count FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.user_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.follower_id = ?
									ORDER BY p.first_name ASC, p.last_name ASC;`
		// AND u.id NOT IN ( SELECT follower_id FROM user_relation WHERE user_id = ? AND follower_id = u.id )
		const data = await pool.query(query, [authUserId, authUserId, userId, limit, offset, userId])
  	return { status: 200, data: data[0], total_count: data[1][0].total_count, count: data[0].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getUserFriends = async (userId, authUserId, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.user_id IS NOT NULL, 1, 0) as is_following,
										IF(ur.user_id = ?, 1, 0) as is_me FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.user_id
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE follower_id = ?
									) following ON following.user_id = u.id
									WHERE ur.follower_id = ? AND u.id IN (
										SELECT follower_id FROM user_relation WHERE user_id = ? AND follower_id = u.id
									)
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;
									
									SELECT COUNT(*) as total_count FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.user_id
									LEFT JOIN person p ON p.user_id = u.id
									WHERE ur.follower_id = ? AND u.id IN (
										SELECT follower_id FROM user_relation WHERE user_id = ? AND follower_id = u.id
									)
									ORDER BY p.first_name ASC, p.last_name ASC;`
		const data = await pool.query(query, [authUserId, authUserId, userId, userId, limit, offset, userId, userId])
  	return { status: 200, data: data[0], total_count: data[1][0].total_count, count: data[0].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.searchUserFollower = async (userId, authUserId, keyword, limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(following.user_id IS NOT NULL, 1,0) as is_following,
										IF(u.id = ?, 1, 0) as is_me FROM person p
									LEFT JOIN user u ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE follower_id = ?
									) following ON following.user_id = u.id
									WHERE (p.first_name LIKE '%${keyword}%' OR p.last_name LIKE '%${keyword}%' OR u.bib_number = ?) AND u.id IN (
										SELECT follower_id FROM user_relation WHERE user_id = ?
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
										IF(following.user_id IS NOT NULL, 1,0) as is_following,
										IF(u.id = ?, 1, 0) as is_me FROM person p
									LEFT JOIN user u ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE follower_id = ?
									) following ON following.user_id = u.id
									WHERE (p.first_name LIKE '%${keyword}%' OR p.last_name LIKE '%${keyword}%' OR u.bib_number = ?) AND u.id IN (
										SELECT user_id FROM user_relation WHERE follower_id = ?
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
										IF(following.user_id IS NOT NULL, 1,0) as is_following,
										IF(u.id = ?, 1, 0) as is_me FROM user_relation ur
									LEFT JOIN user u ON u.id = ur.user_id
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE follower_id = ?
									) following ON following.user_id = u.id
									WHERE ur.follower_id = ? AND ur.user_id IN (
										SELECT follower_id FROM user_relation WHERE user_id = ? AND follower_id = u.id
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
		const query = `SELECT u.id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
										IF(ur.user_id IS NOT NULL, 1,0) as is_following,
										IF(u.id = ?, 1,0) as is_me FROM person p
									LEFT JOIN user u ON p.user_id = u.id
									LEFT JOIN (
										SELECT * FROM user_relation WHERE follower_id = ?
									) ur ON ur.user_id = u.id
									WHERE first_name LIKE '%${keyword}%' OR last_name LIKE '%${keyword}%' OR bib_number = ?
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;`
		const data = await pool.query(query, [authUserId, authUserId, keyword, limit, offset])
		return { status: 200, data, count: data.length }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

const getGlobalRanking = async (userId, limit, offset, filters) => {
	let { category, gender } = filters;
	filter = gender ? `WHERE p.gender = '${gender}'` : ''
  try{
		const query = `SET @user_id := ?;
									SELECT name, @start:= start_date as start_date, @end:=end_date as end_date FROM season ORDER BY created_at DESC LIMIT 1;
									SELECT * FROM (
										SELECT @rank := @rank + 1 as rank, user.* FROM
											(SELECT u.id, u.bib_number, COALESCE(s.distance, 0) as distance, COALESCE(s.pacing, 0) as pacing,
												p.avatar_url, p.first_name, p.last_name, IF(u.id = @user_id, 1, 0) AS is_me FROM user u
											LEFT JOIN person p ON p.user_id = u.id
											LEFT JOIN (
												SELECT user_id, SUM(distance) as distance, AVG(pacing) as pacing
												FROM sprint WHERE created_at >= @start AND created_at <= @end GROUP BY user_id
											) as s ON s.user_id = u.id ${filter} ORDER BY s.${category} DESC, p.created_at ASC LIMIT ? OFFSET ?) user,
											(SELECT @rank := ${offset} as rank) rank
										) A;

									SELECT * FROM (
										SELECT @rank := @rank + 1 as rank, user.* FROM
											(SELECT u.id, u.bib_number, COALESCE(s.distance, 0) as distance, COALESCE(s.pacing, 0) as pacing,
												p.avatar_url, p.first_name, p.last_name FROM user u
											LEFT JOIN person p ON p.user_id = u.id
											LEFT JOIN (
												SELECT user_id, SUM(distance) as distance, AVG(pacing) as pacing
												FROM sprint WHERE created_at >= @start AND created_at <= @end GROUP BY user_id
											) as s ON s.user_id = u.id ${filter} ORDER BY s.${category} DESC, p.created_at ASC) user,
											(SELECT @rank := 0 as rank) rank
										) A
									WHERE id = @user_id`
		const data = await pool.query(query, [userId, limit, offset])
		return { status: 200, my_rank: data[3][0], season: data[1], data: data[2] }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getFriendsRanking = async (authUserId, limit, offset, filters) => {
	let { category, gender } = filters;
	let filter = gender ? `AND p.gender = '${gender}'` : ''
	try {
		const query = `SET @user_id = ?;
									SELECT name, @start:= start_date as start_date, @end:=end_date as end_date FROM season ORDER BY created_at DESC LIMIT 1;
									SELECT * FROM (
										SELECT @rank := @rank + 1 as rank, user.* FROM
											(SELECT u.id, u.bib_number, COALESCE(s.distance, 0) as distance, COALESCE(s.pacing, 0) as pacing,
												p.avatar_url, p.first_name, p.last_name, IF(u.id = @user_id, 1, 0) AS is_me FROM user u
											LEFT JOIN person p ON p.user_id = u.id
											LEFT JOIN (
												SELECT user_id, SUM(distance) as distance, AVG(pacing) as pacing
												FROM sprint WHERE created_at >= @start AND created_at <= @end GROUP BY user_id
											) as s ON s.user_id = u.id
											WHERE (
												u.id = @user_id OR (
													u.id IN (
														SELECT follower_id FROM user_relation WHERE user_id = @user_id
													) AND u.id IN (
														SELECT user_id FROM user_relation WHERE follower_id = @user_id
													)
												)
											) ${filter}
											ORDER BY s.${category} DESC, p.created_at ASC LIMIT ? OFFSET ?) user,
											(SELECT @rank := ${offset} as rank) rank
										) A;

										SELECT * FROM (
											SELECT @rank := @rank + 1 as rank, user.* FROM
												(SELECT u.id, u.bib_number, COALESCE(s.distance, 0) as distance, COALESCE(s.pacing, 0) as pacing,
													p.avatar_url, p.first_name, p.last_name FROM user u
												LEFT JOIN person p ON p.user_id = u.id
												LEFT JOIN (
													SELECT user_id, SUM(distance) as distance, AVG(pacing) as pacing
													FROM sprint WHERE created_at >= @start AND created_at <= @end GROUP BY user_id
												) as s ON s.user_id = u.id
												WHERE (
													u.id = @user_id OR (
														u.id IN (
															SELECT follower_id FROM user_relation WHERE user_id = @user_id
														) AND u.id IN (
															SELECT user_id FROM user_relation WHERE follower_id = @user_id
														)
													)
												) ${filter}
												ORDER BY s.${category} DESC, p.created_at ASC ) user,
												(SELECT @rank := 0 as rank) rank
											) A
										WHERE id = @user_id;`
		const data = await pool.query(query, [authUserId, limit, offset])
		return { status: 200, my_rank: data[3][0], season: data[1], data: data[2] }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

const getUserRelation = async (followerId, userId) => {
	try {
		const query = 'SELECT * FROM user_relation WHERE follower_id = ? AND user_id = ?'
		const data = await pool.query(query, [followerId, userId])
		return { status: 200, data }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}
