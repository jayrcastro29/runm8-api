const pool = require('../config/db');
const responseMsg = require('../helper/response');
const BadgeList = require('../model/badge_list');
const eventRegService = require('./eventRegService')
const helperService = require('./helperService')

exports.createSprint = async (sprint) => {
  delete sprint.error;

  const sprintRes = await helperService.singleInsert('sprint', sprint)
  if(sprintRes.error) return sprintRes;

  const updateRace = await updateUserRaces(sprint)
  if(updateRace.error) return updateRace;

  if(updateRace.completedRaces.length > 0){
    const badges = new BadgeList(updateRace.completedRaces, 'event')
    if(badges.error.length > 0) return { error: { errors: badges.error, status: 200 } }
    const badgeRes = await helperService.insert('user_badge', badges.list)
    if(badgeRes.error) return badgeRes;
  }

  return responseMsg().SPRINT_CREATED_SUCCESSFUL
}

exports.joinEvent = async (eventParam, participant, race) => {
  delete eventParam.error;
  delete participant.error;
  delete race.error;

  let { event_id, event_category_id, event_package_id } = eventParam;
  const eventCategory = await eventRegService.getEventCategoryPackage(event_id, event_category_id, event_package_id);
  if(eventCategory.error) return eventCategory;

  const regData = await eventRegService.getUserRegistration(eventParam.event_id, eventParam.user_id)
  if(regData.error || regData.status === 409) return regData;

  eventParam.is_registered = eventCategory.data.is_free
  const joinRes = await eventRegService.createEventRegistration(eventParam);
  if(joinRes.error) return joinRes;

	const participantRes = await helperService.singleInsert('participant', participant)
  if(participantRes.error) return participantRes;

	const raceREs = await helperService.singleInsert('race', race)
  if(raceREs.error) return raceREs;

  if(eventCategory.data.is_free){
    return responseMsg().EVENT_REGISTRATION_SUCCESSFUL
  }
  return responseMsg().EVENT_REGISTRATION_PENDING
}

const updateUserRaces = async (sprint) => {
  try{
    let { user_id, distance, duration } = sprint;
    const query = `SET @now = UTC_TIMESTAMP(), @user_id = ?;
                  UPDATE race r LEFT JOIN event_registration er ON r.event_registration_id = er.id
                  LEFT JOIN event e ON e.id = er.event_id
                  LEFT JOIN event_category ec ON ec.id = er.event_category_id
                  SET r.updated_at = @now, r.total_distance = (@tempDistance:= r.total_distance + ?), r.total_duration = (@tempDuration:= r.total_duration + ?),
                      r.pacing = @tempDistance / ( ( @tempDuration/1000 )/ 3600 ), r.is_completed = IF(@tempDistance >= ec.distance, 1, 0),
                      completed_at = IF(@tempDistance >= ec.distance, @now, null)
                  WHERE er.user_id = @user_id AND r.is_completed = 0 AND er.is_registered = 1 AND @now >= e.start_date AND @now < e.end_date;

                  SELECT @user_id as user_id, e.id as reference_id, ec.badge_url as image_url, CONCAT('(', ROUND(ec.distance), 'K) ', e.title) as name
                  FROM race r LEFT JOIN event_registration er ON r.event_registration_id = er.id
                  LEFT JOIN event e ON e.id = er.event_id
                  LEFT JOIN event_category ec ON ec.id = er.event_category_id
                  WHERE r.updated_at = @now AND er.user_id = @user_id AND r.is_completed = 1;`
    const data = await pool.query(query, [user_id, distance, duration])
    return { completedRaces: data[data.length-1] }
  }catch(error){
		return { error: { message: error.sqlMessage, status: 500 } }
  }
}
