const pool = require('../config/db');
const helperService = require('../services/helperService')
const responseMsg = require('../helper/response')

exports.getLeaderboards = async (userId, limit, offset, filters) => {
	let { category, gender } = filters;
	filter = `WHERE u.active = 1`
	filter += gender ? ` AND p.gender = '${gender}'` : ''
  try{
		const query = `SELECT * FROM (
										SELECT @rank := @rank + 1 as rank, user.* FROM
											(SELECT u.id, u.bib_number, COALESCE(s.distance, 0) as distance, COALESCE(s.pacing, 0) as pacing,
												p.avatar_url, p.first_name, p.last_name FROM user u
											LEFT JOIN person p ON p.user_id = u.id
											LEFT JOIN (
												SELECT user_id, SUM(distance) as distance, AVG(pacing) as pacing
												FROM sprint GROUP BY user_id
											) as s ON s.user_id = u.id ${filter} ORDER BY s.${category} DESC, p.created_at ASC LIMIT ? OFFSET ?) user,
										(SELECT @rank := ${offset} as rank) rank ) A;
										
									SELECT * FROM (
										SELECT @rank := @rank + 1 as rank, user.* FROM
											(SELECT u.id, u.bib_number, COALESCE(s.distance, 0) as distance, COALESCE(s.pacing, 0) as pacing,
												p.avatar_url, p.first_name, p.last_name FROM user u
											LEFT JOIN person p ON p.user_id = u.id
											LEFT JOIN (
												SELECT user_id, SUM(distance) as distance, AVG(pacing) as pacing
												FROM sprint GROUP BY user_id
											) as s ON s.user_id = u.id WHERE u.active = 1 ORDER BY s.${category} DESC, p.created_at ASC) user,
										(SELECT @rank := 0 as rank) rank ) A
									WHERE id = ?`
		const data = await pool.query(query, [limit, offset, userId])
		return { status: 200, data: data[0], my_rank: data[1][0], total_count: data[0].length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.followUser = async (userRelation) => {
	let { following_user_id, user_id } = userRelation;
	if(following_user_id === user_id) return responseMsg().ERROR_FOLLOWING_SELF
	const userRes = await helperService.getByField('user', 'id', following_user_id, 'User')
	if(userRes.error) return userRes;

	const isFollowed = await getUserRelation(user_id, following_user_id);
	if(isFollowed.error) return isFollowed;
	if(isFollowed.data.length > 0) return responseMsg().USER_ALREADY_FOLLOWED

	const followRes = await helperService.singleInsert('user_relation', userRelation)
	if(followRes.error) return followRes;
	
	return responseMsg().USER_FOLLOWED_SUCCESSFUL
}

exports.unfollowUser = async (userId, followingId) => {
	if(followingId === userId) return responseMsg().ERROR_UNFOLLOWING_SELF

	const query = 'WHERE user_id = ? AND following_user_id = ?'
	const isFollowed = await getUserRelation(userId, followingId);
	if(isFollowed.error) return isFollowed;
	if(isFollowed.data.length === 0) return responseMsg().ERROR_NOT_FOLLOWED

	const unfollowRes = await helperService.deleteByQuery('user_relation', query, [userId, followingId])
	if(unfollowRes.error) return unfollowRes;

	return responseMsg().USER_UNFOLLOWED_SUCCESSFUL
}

const getUserRelation = async (userId, followingId) => {
	try {
		const query = 'SELECT * FROM user_relation WHERE user_id = ? AND following_user_id = ?'
		const data = await pool.query(query, [userId, followingId])
		return { status: 200, data }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

