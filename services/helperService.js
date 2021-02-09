const pool = require('../config/db');
const helper = require('../helper')
const responseMsg = require('../helper/response')
const axios = require('axios').default;

exports.insert = async (table, data) => {
	try {
		if(!Array.isArray(data) || !data || data.length === 0) return { error: responseMsg().DATA_ARRAY_ERROR }
		let keys = helper.getColumns(data[0])
		let values = helper.getValues(data)

		await pool.query(`INSERT INTO ${table} (${keys}) VALUES ?`, [values])
		return { status: 200 }
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.singleInsert = async (table, data) => {
	try {
		const query = `INSERT INTO ${table} SET ?`
		await pool.query(query, [data])
		return { status: 200 }
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.updateByField = async (table, params = {}, field, fValue) => {
	try {
		delete params.error;
		const query = `UPDATE ${table} SET ? WHERE ${field} = ?`
		const data = await pool.query(query, [params, fValue])
		return { status: 200, data }
	} catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.updateByQuery = async (table, params, query, values = []) => {
	try {
		const res = await pool.query(`UPDATE ${table} SET ? ${query}`, [params, ...values])
		return res;
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}


exports.delete = async (table, id) => {
	try {
		const query = `DELETE FROM ${table} WHERE id = ?`
		const res = await pool.query(query, [id])
		return res;
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.deleteByQuery = async (table, query, values = []) => {
	try {
		const res = await pool.query(`DELETE FROM ${table} ${query}`, values)
		return res;
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}

exports.getAllFromTable = async (fields, table, query, values) => {
	try{
		fields = Array.isArray(fields) ? fields.join(', ') : '*'
    const data = await pool.query(`SELECT ${fields} FROM ${table} ${query}`, values)
    return { data, status: 200, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getByField = async (table, field, value, placeholder, fields) => {
	try {
		fields = Array.isArray(fields) ? fields.join(', ') : '*'
		placeholder = placeholder ? placeholder : table.toUpperCase();
    const data = await pool.query(`SELECT ${fields} FROM ${table} WHERE ${field} = ?`, [value])
    if(data.length == 0) return { error: responseMsg(placeholder).NOT_EXIST }
    return { status: 200, data: data[0] }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getByQuery = async (table, query, values = [], placeholder, fields) => {
	try {
		fields = Array.isArray(fields) ? fields.join(', ') : '*'
		placeholder = placeholder ? placeholder : table.toUpperCase();
    const data = await pool.query(`SELECT ${fields} FROM ${table} ${query}`, values)
    if(data.length == 0) return { error: responseMsg(placeholder).NOT_EXIST }
    return { status: 200, data: data[0] }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.axios = async (method, url, data) => {
	try {
		const response = await axios({ method, url, data });
		return {...response.data, status: response.status }
	} catch (error) {
		return { error: error.response.data.error, status: error.response.status }
	}
}
