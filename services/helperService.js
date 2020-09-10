const pool = require('../config/db');
const helper = require('../helper')
const format = require('pg-format');
const responseMsg = require('../helper/response')

exports.insert = async (table, data) => {
	try {
		if(!Array.isArray(data) || !data || data.length === 0) return {}
		let keys = helper.getColumns(data[0])
		let values = helper.getValues(data)

		const query = format(`INSERT INTO ${table} (${keys}) VALUES %L`, values)
		return await pool.query(query)
	} catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
	}
}


exports.singleInsert = async (table, data) => {
	try {
		const query = `INSERT INTO ${table} SET ?`
		return await pool.query(query, [data])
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

exports.getAllFromTable = async (fields, table, query, values = []) => {
	try{
		fields = Array.isArray(fields) ? fields : ['*']
    const data = await pool.query(`SELECT ${fields.join(', ')} FROM ${table} ${query}`, values)
    return { data, status: 200, total_count: data.length }
  }catch(error){
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getByField = async (table, field, value, placeholder) => {
	try {
		placeholder = placeholder ? placeholder : table.toUpperCase();
    const data = await pool.query(`SELECT * FROM ${table} WHERE ${field} = ?`, [value])
    if(data.length == 0) return { error: responseMsg(placeholder).NOT_EXIST }
    return data[0]
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}
