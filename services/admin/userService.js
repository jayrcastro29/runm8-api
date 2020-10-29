const pool = require('../../config/db');
const responseMsg = require('../../helper/response');

exports.getAllUsers = async (limit, offset, filters) => {
	let { role, active } = filters;
	let filter = role ? `WHERE role = '${role}'` : '';
	if(filter){
		filter += active !== null ? ` AND active = '${active}'` : ''
	}else{
		filter += active !== null ? `WHERE active = '${active}'` : ''
	}
	try {
		const query = `SELECT u.id, u.bib_number, u.email, p.avatar_url, p.first_name, p.last_name, u.active, u.role FROM user u
									LEFT JOIN person p ON p.user_id = u.id
									${filter}
									ORDER BY p.first_name ASC, p.last_name ASC, u.created_at DESC LIMIT ? OFFSET ?;

									SELECT COALESCE(COUNT(*), 0) as user_total FROM user ${filter};`
		const data = await pool.query(query, [limit, offset])
		return { status: 200, data: data[0], user_total: data[1][0].user_total  }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.getUserById = async (userId) => {
	try {
		const query = `SELECT u.*, p.*, a.* FROM user u
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN address a ON a.user_id = u.id WHERE u.id = ?;`
		const data = await pool.query(query, [userId])
		if(data.length === 0) return { error: responseMsg('User').NOT_EXIST }
		return { status: 200, data: data[0]  }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.updatePerson = async (userId, params) => {
  try {
    delete params.error;
		let { updated_at, ...withoutUpdatedAt } = params
		if(Object.keys(withoutUpdatedAt).length === 0) return responseMsg().PROFILE_NOTHING_TO_UPDATE

		await pool.query('UPDATE person SET ? WHERE user_id = ?', [params, userId])
		return responseMsg().PROFILE_UPDATE_SUCCESSFUL
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.updateAddress = async (userId, params) => {
  try {
    delete params.error;
		let { updated_at, ...withoutUpdatedAt } = params
		if(Object.keys(withoutUpdatedAt).length === 0) return responseMsg().PROFILE_NOTHING_TO_UPDATE

		await pool.query('UPDATE address SET ? WHERE user_id = ?', [params, userId])
		return responseMsg().PROFILE_UPDATE_SUCCESSFUL
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.deactivateUser = async (userId) => {
	try {
		const query = 'UPDATE user SET active = 0 WHERE id = ?'
		await pool.query(query, [userId])
		return { status: 200 }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.activateUser = async (userId) => {
	try {
		const query = 'UPDATE user SET active = 1 WHERE id = ?'
		await pool.query(query, [userId])
		return { status: 200 }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.changeUserPassword = async (userId, param) => {
	try {
		delete param.error;
		const query = 'UPDATE user SET ? WHERE id = ?'
		await pool.query(query, [param, userId])
		return { status: 200 }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.deleteUser = async (userId) => {
	try {
		const query = 'DELETE FROM user WHERE id = ?'
		await pool.query(query, [userId])
		return { status: 200 }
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