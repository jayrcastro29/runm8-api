const pool = require('../../config/db');

exports.getAllParticipants = async (eventId, filters, limit, offset) => {
  let { status, user } = filters;
  let filter = participantFilter(status);
  filter = user != null ? `${filter} AND (p.first_name LIKE '%${user}%'
  OR p.last_name LIKE '%${user}%' OR u.bib_number = '${user}' OR p.mobile_number LIKE '%${user}%')` : filter
  try {
    const query = `SET @eventId:= ?;
                  SELECT er.id as event_registration_id, er.registration_number, er.is_registered,
                    ep.package_fee, ep.name as package_name, u.id as user_id, u.bib_number,
                    p.first_name, p.last_name, p.avatar_url, COALESCE(pp.is_rejected, 0) as is_rejected,
                    pp.image_url, er.created_at FROM event_registration er
                  LEFT JOIN user u ON u.id = er.user_id
                  LEFT JOIN event_package ep ON ep.id = er.event_package_id
                  LEFT JOIN person p ON p.user_id = u.id
                  LEFT JOIN payment_proof pp ON pp.event_registration_id = er.id
                  WHERE er.event_id = @eventId ${filter}
                  ORDER BY er.created_at DESC LIMIT ? OFFSET ?;

                  SELECT COUNT(*) as total_count FROM event_registration er
                  LEFT JOIN user u ON u.id = er.user_id
                  LEFT JOIN person p ON p.user_id = u.id
                  LEFT JOIN payment_proof pp ON pp.event_registration_id = er.id
                  WHERE er.event_id = @eventId ${filter}`
    const data = await pool.query(query, [eventId, limit, offset])
    return { data: data[1], status: 200, total_count: data[2][0].total_count }
  } catch (error){
    return { error: error.sqlMessage, status: 500 }
  }
}

exports.getParticipantsRace = async (eventId, limit, offset, filters) => {
  let { status, user } = filters;
  let filter = status != null ? `AND r.is_completed = ${status}` : ''
  filter = user != null ? `${filter} AND (p.first_name LIKE '%${user}%'
    OR p.last_name LIKE '%${user}%' OR u.bib_number = '${user}' OR p.mobile_number LIKE '%${user}%')` : filter
  try {
    const query = `SET @eventId:= ?;
                  SELECT er.id as event_registration_id, er.registration_number,
                    u.id as user_id, u.bib_number, p.first_name, p.last_name, p.avatar_url,
                    r.goal, r.total_distance, r.is_completed, r.completed_at,
                    er.created_at FROM event_registration er
                  LEFT JOIN user u ON u.id = er.user_id
                  LEFT JOIN person p ON p.user_id = u.id
                  LEFT JOIN race r ON er.id = r.event_registration_id
                  WHERE er.event_id = @eventId AND er.is_registered = 1 ${filter}
                  ORDER BY er.created_at DESC LIMIT ? OFFSET ?;

                  SELECT COUNT(*) as total_count FROM event_registration er
                  LEFT JOIN race r ON er.id = r.event_registration_id
                  LEFT JOIN user u ON u.id = er.user_id
                  LEFT JOIN person p ON p.user_id = u.id
                  WHERE er.event_id = @eventId AND er.is_registered = 1 ${filter}`
    const data = await pool.query(query, [eventId, limit, offset])
    return { data: data[1], status: 200, total_count: data[2][0].total_count }
  } catch (error){
    return { error: error.sqlMessage, status: 500 }
  }
}

exports.getParticipantRewards = async (participantId) => {
  try {
    const query = `SELECT p.event_registration_id, pr.participant_id, pr.reward_id,
                    pr.attributes, er.name, img.src FROM participant_reward pr
                  LEFT JOIN event_reward er ON er.id = pr.reward_id
                  LEFT JOIN participant p ON p.id = pr.participant_id
                  LEFT JOIN (
										SELECT * FROM image_relation ir
                    LEFT JOIN image i ON i.id = ir.image_id
                    WHERE i.type = 'reward'
                    ORDER BY ir.position asc LIMIT 1
									) img ON img.primary_ref_id = er.id
                  WHERE p.id = ?`;

    const data = await pool.query(query, [participantId])
    return { data, status: 200 }
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}

exports.getParticipantsRaceLog = async (registrationId, limit, offset) => {
  try {
    const query = `SET @registrationId = ?;
                  SELECT s.* FROM event_registration er
                  LEFT JOIN race r ON r.event_registration_id = er.id
                  LEFT JOIN race_sprint rs ON rs.race_id = r.id
                  LEFT JOIN sprint s ON s.id = rs.sprint_id
                  WHERE er.id = @registrationId AND s.id IS NOT NULL
                  ORDER BY s.created_at DESC LIMIT ? OFFSET ?;

                  SELECT r.total_distance, r.pacing as average_pacing FROM event_registration er
                  LEFT JOIN race r ON r.event_registration_id = er.id
                  WHERE er.id = @registrationId`
    const data = await pool.query(query, [registrationId, limit, offset])
    return {
      data: data[1],
      total_distance: data[2][0].total_distance,
      average_pacing: data[2][0].average_pacing,
      count: data[1].length,
      status: 200
    }
  } catch (error) {
		return { error: error.sqlMessage, status: 500 }
  }
}

const participantFilter = (status) => {
  let filter = ''
  switch(status){
    case 'pending':
      filter = `AND er.is_registered = 0 AND (pp.is_rejected = 0 OR pp.is_rejected is NULL)`
      break;
    case 'registered':
      filter =  `AND er.is_registered = 1 AND (pp.is_rejected = 0 OR pp.is_rejected is NULL)`
      break;
    case 'rejected':
      filter =  `AND pp.is_rejected = 1 AND er.is_registered = 0`
      break;
    default:
      break;
  }
  return filter;
}