const pool = require('../../config/db')

exports.getAllSubmission = async (filters, limit, offset) => {
  let query = '';
  filter = filters.status != null ? `WHERE status = '${filters.status}'` : ''
  query = `SELECT * FROM sprint_submission
          ${filter} ORDER BY created_at ASC, date ASC
          LIMIT ? OFFSET ?; 

          SELECT COUNT(*) as total FROM sprint_submission ${filter};`

  try{
    const data = await pool.query(query, [limit, offset])
    return { data: data[0], status: 200, page_count: data[0].length, total_count: data[1][0].total }
  }catch(error){
    return { error: error.sqlMessage, status: 500 }
  }
}
