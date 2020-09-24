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
										(SELECT @rank := ${offset} as rank) rank ) A;`
		const data = await pool.query(query, [limit, offset])
		return { status: 200, data, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
