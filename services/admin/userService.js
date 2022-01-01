const pool = require('../../config/db');
const responseMsg = require('../../helper/response');
const helperService = require('../helperService')

exports.getAllUsers = async (limit, offset, filters) => {
	let { role, active, user } = filters;
	let filter = user != null ? `WHERE (p.first_name LIKE '%${user}%'
				OR p.last_name LIKE '%${user}%' OR u.bib_number = '${user}')` : ''
	if(filter){
		filter += role !== null ? ` AND role = '${role}'` : ''
		filter += active !== null ? ` AND active = '${active}'` : ''
	}else{
		filter = role !== null ? `WHERE role = '${role}'` : ''
		if(filter){
			filter += active !== null ? ` AND active = '${active}'` : ''
		}else{
			filter += active !== null ? `WHERE active = '${active}'` : ''
		}
	}

	try {
		const query = `SELECT u.id, u.bib_number, u.email, p.avatar_url, p.first_name, p.last_name,
										u.active, u.role, u.is_fb_login, u.is_apple_id_login, p.mobile_number, a.address_line,
										a.city, a.province, u.created_at FROM user u
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN address a ON a.user_id = u.id
									${filter}
									ORDER BY u.created_at DESC, p.first_name ASC, p.last_name ASC LIMIT ? OFFSET ?;

									SELECT u.id, u.bib_number, p.first_name, p.last_name, u.active, u.role FROM user u
									LEFT JOIN person p ON p.user_id = u.id
									${filter};`
		const data = await pool.query(query, [limit, offset])
		return { status: 200, data: data[0], user_total: data[1].length }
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

exports.updateUser = async (userId, user, person, address) => {
	delete user.error;
	delete person.error;
	delete address.error;

	try {
		const query = `SET @user_id:= ?;
									UPDATE user SET ? WHERE id = @user_id;
									UPDATE person SET ? WHERE user_id = @user_id;
									UPDATE address SET ? WHERE user_id = @user_id;`
		await pool.query(query, [userId, user, person, address])
		return responseMsg().USER_UPDATED_SUCCESSFULLY
		return 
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
	let currentYear = new Date().getFullYear()
	let { category, gender } = filters;
	let sort = category == 'average_pacing' ? 'IS NULL, average_pacing ASC' : 'DESC'
	filter = gender ? `WHERE p.gender = '${gender}' AND u.role = 'user'` : `WHERE u.role = 'user'`
  try{
		const query = `SELECT RANK() OVER w AS 'rank', u.id, u.bib_number, COALESCE(s.total_distance, 0) as distance, s.average_pacing as pacing,
										p.avatar_url, p.first_name, p.last_name FROM user u
									LEFT JOIN person p ON p.user_id = u.id
									LEFT JOIN sprint_stats s ON s.user_id = u.id AND s.year = ${currentYear}
									${filter} WINDOW w AS (ORDER BY s.${category} ${sort}, p.created_at ASC) LIMIT ? OFFSET ?;
									
									SELECT COUNT(*) as total FROM user u
									LEFT JOIN person p ON p.user_id = u.id
									${filter};`
		const data = await pool.query(query, [limit, offset])
		return { status: 200, data: data[0], total_count: data[1][0].total }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getUserEmails = async () => {
	try {
		const data = await pool.query(`SELECT email FROM user WHERE role = 'user'`)
		return { data, status: 200 }
	} catch (error) {
		return { error: error.sqlMessage, status: 500 }
	}
}

exports.getNewActiveUsers = async () => {
	try {
		const query = `SELECT COUNT(*) as total_new_user FROM user
									WHERE ( ( (UNIX_TIMESTAMP() - UNIX_TIMESTAMP(created_at) ) / 3600) BETWEEN 0 AND 24 )
									AND active = 1;`
		const data = await pool.query(query);
		return { data: data[0], status: 200 }
	} catch (error) {
		return { error: error.sqlMessage, status: 500 }
	}
}

exports.getUserRegistrationPerDay = async () => {
	try {
		const query = `SELECT a.* FROM (
										SELECT DATE(created_at) as x, COUNT(id) as y FROM user
										WHERE active = 1 AND role = 'user'
										GROUP BY x
									) a ORDER BY a.x;
									
									SELECT i.* FROM (
										SELECT DATE(created_at) as x, COUNT(id) as y FROM user
										WHERE active = 0 AND role = 'user'
										GROUP BY x
									) i ORDER BY i.x;`
		const data = await pool.query(query);
		return { data: { active: data[0], inactive: data[1] }, status: 200 }
	} catch (error) {
		return { error: error.sqlMessage, status: 500 }
	}
}
