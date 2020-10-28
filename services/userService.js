const pool = require('../config/db');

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

const getGlobalRanking = async (userId, limit, offset, filters) => {
	let { category, gender } = filters;
	filter = gender ? `WHERE p.gender = '${gender}'` : ''
  try{
		const query = `SET @user_id := ?;
									SELECT * FROM (
										SELECT @rank := @rank + 1 as rank, user.* FROM
											(SELECT u.id, u.bib_number, COALESCE(s.distance, 0) as distance, COALESCE(s.pacing, 0) as pacing,
												p.avatar_url, p.first_name, p.last_name, IF(u.id = @user_id, 1, 0) AS is_me FROM user u
											LEFT JOIN person p ON p.user_id = u.id
											LEFT JOIN (
												SELECT user_id, SUM(distance) as distance, AVG(pacing) as pacing
												FROM sprint GROUP BY user_id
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
												FROM sprint GROUP BY user_id
											) as s ON s.user_id = u.id ${filter} ORDER BY s.${category} DESC, p.created_at ASC) user,
											(SELECT @rank := 0 as rank) rank
										) A
									WHERE id = @user_id`
		const data = await pool.query(query, [userId, limit, offset])
		return { status: 200, my_rank: data[2][0], data: data[1], count: data[1].length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getFriendsRanking = async (authUserId, limit, offset, filters) => {
	let { category, gender } = filters;
	filter = ``
	filter += gender ? `AND p.gender = '${gender}'` : ''
	try {
		const query = `SET @user_id = ?;
									SELECT * FROM (
										SELECT @rank := @rank + 1 as rank, user.* FROM
											(SELECT u.id, u.bib_number, COALESCE(s.distance, 0) as distance, COALESCE(s.pacing, 0) as pacing,
												p.avatar_url, p.first_name, p.last_name, IF(u.id = @user_id, 1, 0) AS is_me FROM user u
											LEFT JOIN person p ON p.user_id = u.id
											LEFT JOIN (
												SELECT user_id, SUM(distance) as distance, AVG(pacing) as pacing
												FROM sprint GROUP BY user_id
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
													FROM sprint GROUP BY user_id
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
		return { status: 200, my_rank: data[2][0], data: data[1], count: data[1].length, }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}
