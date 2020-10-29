const pool = require('../../config/db');

exports.getAllUsers = async (limit, offset) => {
	try {
		const query = `SELECT u.id, u.bib_number, u.email, p.avatar_url, p.first_name, p.last_name FROM user u
									LEFT JOIN person p ON p.user_id = u.id
									ORDER BY p.first_name ASC, p.last_name ASC, u.created_at DESC LIMIT ? OFFSET ?;

									SELECT COALESCE(COUNT(*), 0) as user_total FROM user;`
		const data = await pool.query(query, [limit, offset])
		return { status: 200, data: data[0], user_total: data[1][0].user_total  }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.getLeaderboards = async (limit, offset, filters) => {
	let { category, gender } = filters;
	filter = gender ? `WHERE p.gender = '${gender}'` : ''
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
											(SELECT @rank := ${offset} as rank) rank
									) A;`
		const data = await pool.query(query, [limit, offset])
		return { status: 200, data }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}