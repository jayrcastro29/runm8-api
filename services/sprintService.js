
const pool = require('../config/db');
const RaceSprint = require('../model/race_sprint');
const helperService = require('./helperService')
const activityService = require('./activityService')
const helper = require('../helper')

exports.onJoinUpdateRace = async (userId, eventId, regId) => {
  const sprints = await getSprintsOnEventDuration(userId, eventId)
  if(sprints.error) return sprints;

  let { data } = sprints;
  if(data.length === 0) return {}

  const race = await helperService.getByField('race', 'event_registration_id', regId)
  if(race.error) return race;
  let { id, goal } = race.data;

  const params = setRaceSprints(data, id, goal);
  let { raceSprints, totalDistance, totalDuration } = params

  const rsRes = await helperService.insert('race_sprint', raceSprints)
  if(rsRes.error) return rsRes;

  let isFinished = totalDistance >= goal
  const updateRes = await updateRaceProgress(totalDistance, totalDuration, id, isFinished, userId)
  return updateRes;
}

const updateRaceProgress = async (distance, duration, raceId, isFinished, userId) => {
  let params = {
    total_distance: distance,
    total_duration: duration,
    pacing: helper.calculateAveragePacing(duration, distance),
    is_completed: isFinished,
    completed_at: isFinished ? new Date() : null
  }

  const update = await helperService.updateByField('race', params, 'id', raceId)
  if(update.error) return update;

  if(isFinished){
    const badgeInfo = await getBadgeFromRace(raceId, userId);
    if(badgeInfo.error) return badgeInfo;

    const onFinishRes = await activityService.onFinishRace(badgeInfo.data)
    if(onFinishRes.error) return onFinishRes;
  }

  return {}
}

const getBadgeFromRace = async (raceId, userId) => {
  try {
    const query = `SET @user_id:= ?;
                  SELECT @user_id as user_id, e.id as reference_id, i.src as image_url,
                    CONCAT('(', ROUND(ec.distance), 'K) ', e.title) as name, r.id as race_id
                  FROM race r LEFT JOIN event_registration er ON r.event_registration_id = er.id
                  LEFT JOIN event e ON e.id = er.event_id
                  LEFT JOIN event_category ec ON ec.id = er.event_category_id
                  LEFT JOIN image_relation ir ON ir.primary_ref_id = ec.id
                  LEFT JOIN image i ON i.id = ir.image_id AND i.type = 'badge'
                  WHERE r.id = ?;`
    const data = await pool.query(query, [userId, raceId])
    return { data: data[1], status: 200 }
  } catch (error) {
		return { error: error.sqlMessage, status: 500 }
  }
}

const setRaceSprints = (sprints, raceId, goal, totalDistance = 0, totalDuration = 0, raceSprints = []) => {
  if(sprints.length === 0 || totalDistance >= goal) return { raceSprints, totalDistance, totalDuration };
  totalDistance += sprints[0].distance
  totalDuration += sprints[0].duration

  let temp = new RaceSprint({
    race_id: raceId,
    sprint_id: sprints[0].id
  })

  delete temp.error;
  raceSprints.push(temp);
  sprints.shift();
  return setRaceSprints(sprints, raceId, goal, totalDistance, totalDuration, raceSprints)
}

const getSprintsOnEventDuration = async (userId, eventId) => {
  try {
    const query = `SET @user_id := ?, @event_id := ?;
                  SELECT s.* FROM sprint s
                  LEFT JOIN event e ON e.id = @event_id
                  WHERE s.user_id = @user_id AND s.ended_at >= e.start_date
                    AND s.ended_at <= e.end_date
                  ORDER BY s.ended_at DESC;`
    const data = await pool.query(query, [userId, eventId])
    return { data: data[1], status: 200 }
  } catch (error) {
    return { error: error.sqlMessage, status: 500 }
  }
}
