const pool = require('../../config/db');

exports.getAllParticipants = async (eventId, filters, limit, offset) => {
  let status = filters.status 
  let filter = '';
  if(status){
    filter = status == 'registered' ? `AND er.is_registered = 1` : `AND er.is_registered = 0`
  }
  try {
    const query = `SET @eventId:= ?;
                  SELECT er.id as event_registration_id, er.registration_number, er.is_registered,
                  u.id as user_id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
                  COALESCE(pp.is_rejected, 0) as is_rejected FROM event_registration er
                  LEFT JOIN user u ON u.id = er.user_id
                  LEFT JOIN person p ON p.user_id = u.id
                  LEFT JOIN payment_proof pp ON pp.event_registration_id = er.id
                  WHERE er.event_id = @eventId ${filter}
                  ORDER BY er.created_at DESC LIMIT ? OFFSET ?;

                  SELECT COUNT(*) as total_count FROM event_registration er
                  WHERE er.event_id = @eventId ${filter}`
    const data = await pool.query(query, [eventId, limit, offset])
    return { data: data[1], status: 200, total_count: data[2][0].total_count }
  } catch (error){
    return { error: error.sqlMessage, status: 500 }
  }
}
