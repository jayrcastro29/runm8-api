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
		return { status: 200, data: data[0], my_rank: data[1][0], page_count: data[0].length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
