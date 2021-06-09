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

exports.getFinishersInfo = async (eventId, limit, offset) => {
  let limits = limit ? `LIMIT ${limit}` : '';
  let offsets = offset ? `OFFSET ${offset}` : ''
  try { 
    const query = `SET @eventId:= ?;
                  SELECT p.*, pr.rewards, r.goal as category, r.is_completed, er.is_registered,
                    ep.package_fee, ep.name as package_name FROM event_registration er
                  LEFT JOIN participant p ON p.event_registration_id = er.id
                  LEFT JOIN race r ON r.event_registration_id = er.id
                  LEFT JOIN event_package ep ON ep.id = er.event_package_id
                  LEFT JOIN (
                    SELECT participant_id, JSON_ARRAYAGG(JSON_OBJECT(name, CAST(attributes AS JSON))) as rewards from event_reward reward
                    LEFT JOIN (
                      SELECT GROUP_CONCAT(attributes) as attributes, participant_id, reward_id, id
                      FROM participant_reward GROUP BY id
                    ) pr ON pr.reward_id = reward.id
                    GROUP by participant_id
                  ) pr ON pr.participant_id = p.id
                  WHERE er.event_id = @eventId AND er.is_registered = 1 AND r.is_completed = 1
                  ORDER BY p.first_name ASC, p.last_name ASC ${limits} ${offsets};

                  SELECT COUNT(*) as total_count, r.is_completed FROM event_registration er
                  LEFT JOIN race r ON r.event_registration_id = er.id
                  WHERE er.event_id = @eventId AND er.is_registered = 1 AND r.is_completed = 1`
    const data = await pool.query(query, [eventId, limit, offset])
    return { data: data[1], status: 200, total_count: data[2][0].total_count }
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}

exports.getParticipants = async (eventId, limit, offset) => {
  let limits = limit ? `LIMIT ${limit}` : '';
  let offsets = offset ? `OFFSET ${offset}` : ''
  try { 
    const query = `SET @eventId:= ?;
                  SELECT p.*, er.is_registered, r.goal as category, ep.package_fee,
                    ep.name as package_name FROM event_registration er
                  LEFT JOIN participant p ON p.event_registration_id = er.id
                  LEFT JOIN event_package ep ON ep.id = er.event_package_id
                  LEFT JOIN race r ON r.event_registration_id = er.id
                  WHERE er.event_id = @eventId AND er.is_registered = 1
                  ORDER BY p.first_name ASC, p.last_name ASC ${limits} ${offsets};

                  SELECT COUNT(*) as total_count FROM event_registration er
                  WHERE er.event_id = @eventId AND er.is_registered = 1`
    const data = await pool.query(query, [eventId, limit, offset])
    return { data: data[1], status: 200, total_count: data[2][0].total_count }
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}
