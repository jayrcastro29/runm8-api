const pool = require('../config/db');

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
		return { status: 200, data: data[0], my_rank: data[1][0], page_count: data[0].length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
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
									WHERE active = 1 AND first_name LIKE '%${keyword}%' OR last_name LIKE '%${keyword}%' OR bib_number = ?
									ORDER BY p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;`
		const data = await pool.query(query, [authUserId, authUserId, keyword, limit, offset])
		return { status: 200, data, page_count: data.length }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}