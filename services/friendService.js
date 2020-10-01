const pool = require('../config/db');
const helperService = require('../services/helperService')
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

const getUserRelation = async (followerId, userId) => {
	try {
		const query = 'SELECT * FROM user_relation WHERE follower_id = ? AND user_id = ?'
		const data = await pool.query(query, [followerId, userId])
		return { status: 200, data }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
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
		return { status: 200, data, page_count: data.length }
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
		return { status: 200, data, page_count: data.length }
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
		return { status: 200, data, page_count: data.length }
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
		return { status: 200, data, page_count: data.length }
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
		return { status: 200, data, page_count: data.length }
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
		return { status: 200, data, page_count: data.length }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}
