const pool = require('../../config/db');

exports.getEventSummary = async (eventId) => {
  try {
    const query = `SELECT SUM(IF(er.is_registered, pd.total_fee, 0)) as total_amount, @total_registrant:= COUNT(er.id) as total_registrant,
                    @paid_registrant:= SUM(IF(er.is_registered, 1, 0)) as paid_registrant
                    FROM event_registration er
                  LEFT JOIN payment_detail pd ON pd.event_registration_id = er.id
                  WHERE event_id = ?;`
    const data = await pool.query(query, [eventId]);
    return { data: data[0], status: 200 }
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}
