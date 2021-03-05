const pool = require('../config/db');
const responseMsg = require('../helper/response');
const BadgeList = require('../model/badge_list');
const ActivityLog = require('../model/activity_log');
const sprintService = require('./sprintService')
const helperService = require('./helperService')
const pointService = require('./pointService')
const voucherService = require('./voucherService')
const CONSTANTS = require('../helper/constants');
const helper = require('../helper');
const notificationService = require('./notificationService')

exports.createSprint = async (sprint, raceSprints) => {
  const isPublic = sprint.is_public;
  delete sprint.is_public;

  const duplicate = await getSprintDuplicate(sprint);
  if(duplicate.error) return duplicate
  if(duplicate.data.length >= 1) return responseMsg().DUPLICATE_SPRINT_ERROR

  const sprintRes = await createSprint(sprint)
  if(sprintRes.error) return sprintRes;

  const updateRace = await updateRaceProgress(raceSprints, sprint)
  if(updateRace.error) return updateRace;

  const runLog = await createRunEventLog(sprint, isPublic);
  if(runLog.error) return runLog;

  const point = await pointService.checkRunningPoint(sprint)
  if(point.error) return point;

  return {...responseMsg().SPRINT_CREATED_SUCCESSFUL, earned_points: point.points }
}

exports.getAllSprints = async (userId, limit, offset) => {
  try {
    const query = `SET @userId = ?;
                  SELECT * FROM sprint WHERE user_id = @userId ORDER BY created_at DESC LIMIT ? OFFSET ?;
                  SELECT COUNT(id) as total_count FROM sprint WHERE user_id = @userId;`
    const data = await pool.query(query, [userId, limit, offset]);
    return { status: 200, data: data[1], page_count: data[1].length, total_count: data[2][0].total_count }
  } catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.joinEvent = async (eventReg, participant, race, rewards, payment, event, email) => {
  delete eventReg.error;
  delete participant.error;
  delete race.error;
  delete payment.error;

	const joinRes = await helperService.singleInsert('event_registration', eventReg)
  if(joinRes.error) return joinRes;

	const paymentRes = await helperService.singleInsert('payment_detail', payment)
  if(paymentRes.error) return paymentRes;

	const participantRes = await helperService.singleInsert('participant', participant)
  if(participantRes.error) return participantRes;

	const raceREs = await helperService.singleInsert('race', race)
  if(raceREs.error) return raceREs;

  if(rewards.list){
    const rewardRes = helperService.insert('participant_reward', rewards.list)
    if(rewardRes.error) return rewardRes;
  }

  if(eventReg.is_registered){
    const logRes = await this.createJoinEventLog(eventReg.user_id, event);
    if(logRes.error) return logRes;
    const updateRace = await sprintService.onJoinUpdateRace(eventReg.user_id, event.id, eventReg.id );
    if(updateRace.error) return updateRace;
    
    // subscribe user devices to this event's topic
    await notificationService.subOnEventReg(eventReg.user_id, event.id)
    return responseMsg().EVENT_REGISTRATION_SUCCESSFUL
  }

  if(payment.voucher_id){
    const voucherRes = await voucherService.decreaseUserVoucher(payment.voucher_id, 1)
    if(voucherRes.error) return voucherRes
  }

  return responseMsg().EVENT_REGISTRATION_PENDING
}

exports.getActivityLogs = async (authUserId, limit, offset, filters) => {
  if(filters.scope === 'everyone') return await getFriendsMelogs(authUserId, limit, offset, filters.type)
  return await getPersonalLogs(authUserId, limit, offset, filters.type)
}

exports.getEventSprints = async (userId, eventId, limit, offset) => {
  try {
    const query = `SET @user_id := ?, @event_id := ?;
                  SELECT s.* FROM event_registration er
                  LEFT JOIN race r ON r.event_registration_id = er.id
                  LEFT JOIN race_sprint rs ON rs.race_id = r.id
                  LEFT JOIN sprint s ON s.id = rs.sprint_id
                  WHERE er.user_id = @user_id AND er.event_id = @event_id AND s.id IS NOT NULL
                  ORDER BY s.created_at DESC LIMIT ? OFFSET ?;

                  SELECT r.total_distance, r.pacing as average_pacing FROM event_registration er
                  LEFT JOIN race r ON r.event_registration_id = er.id
                  WHERE er.user_id = @user_id AND er.event_id = @event_id`
    const data = await pool.query(query, [userId, eventId, limit, offset])
    return {
      data: data[1],
      total_distance: data[2][0].total_distance,
      average_pacing: data[2][0].average_pacing,
      count: data[1].length,
      status: 200
    }
  } catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.getAllSubmission = async (userId, filters, limit, offset) => {
  let query = '';
  filter = filters.status != null ? ` AND status = '${filters.status}'` : ''
  query = `SET @userId = ?;
          SELECT * FROM sprint_submission
          WHERE user_id = @userId ${filter} ORDER BY created_at ASC
          LIMIT ? OFFSET ?;

          SELECT COUNT(*) as total FROM sprint_submission WHERE user_id = @userId ${filter};`

  try{
    const data = await pool.query(query, [userId, limit, offset])
    return { data: data[1], status: 200, page_count: data[1].length, total_count: data[2][0].total }
  }catch(error){
    return { error: error.sqlMessage, status: 500 }
  }
}

const getSprintDuplicate = async (sprint) => {
  try {
    let { distance, duration, started_at, ended_at } = sprint;

    const query = `SELECT id FROM sprint
                WHERE distance = ? AND duration = ?
                  AND started_at = CAST(? as datetime) AND ended_at = CAST(? as datetime)
                LIMIT 1`;
    const data = await pool.query(query, [distance, duration, started_at, ended_at])
    return { data, status: 200 }
  } catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
  }
}


const updateUserRaces =  async (races, sprint) => {
  try{
    let raceIds = helper.extractValue(races, 'race_id')
    let multiOr = helper.setMultipleOrQuery('r.id', raceIds)
    let { user_id, distance, duration } = sprint;
    const query = `SET @now := UTC_TIMESTAMP(), @user_id := ?;
                  UPDATE race r
                  SET r.updated_at = @now, r.total_distance = (@tempDistance:= r.total_distance + ?),
                      r.total_duration = (@tempDuration:= r.total_duration + ?),
                      r.pacing = IF(@tempDistance = 0 OR @tempDuration = 0, NULL, SEC_TO_TIME((@tempDuration / @tempDistance)/1000 ) ),
                      r.is_completed = IF(@tempDistance >= r.goal, 1, 0),
                      completed_at = IF(@tempDistance >= r.goal, @now, null)
                  WHERE ${multiOr};

                  SELECT @user_id as user_id, e.id as reference_id, i.src as image_url,
                    CONCAT('(', ROUND(ec.distance), 'K) ', e.title) as name, r.id as race_id
                  FROM race r LEFT JOIN event_registration er ON r.event_registration_id = er.id
                  LEFT JOIN event e ON e.id = er.event_id
                  LEFT JOIN event_category ec ON ec.id = er.event_category_id
                  LEFT JOIN image_relation ir ON ir.primary_ref_id = ec.id
                  LEFT JOIN image i ON i.id = ir.image_id AND i.type = 'badge'
                  WHERE (${multiOr}) AND r.completed_at = @now;`
    const data = await pool.query(query, [user_id, distance, duration])
    return { completedRaces: data[data.length-1], status: 200 }
  }catch(error){
		return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const createBadge = async (completedRaces) => {
  const badges = new BadgeList(completedRaces, 'event')
  if(badges.error.length > 0) return { error: { errors: badges.error, status: 200 } }
  return await helperService.insert('user_badge', badges.list)
}

exports.createJoinEventLog = async (userId, event) => {
  const logs = new ActivityLog({
    user_id: userId,
    reference_id: event.id,
    log_type: 'join_event',
    description: CONSTANTS().join_event(event.title)
  })
  if(logs.error.length > 0) return { error: responseMsg('join_event').ERROR_CREATING_LOG }
  delete logs.error;
  return await helperService.singleInsert('activity_log', logs)
}

const createRunEventLog = async (sprint, isPublic) => {
  const log = new ActivityLog({
    user_id: sprint.user_id,
    reference_id: sprint.id,
    log_type: 'finish_run',
    description: CONSTANTS().finish_run(sprint.distance),
    is_public: isPublic
  })
  if(log.error.length > 0) return { error: responseMsg('finish_run').ERROR_CREATING_LOG }
  delete log.error;
  return await helperService.singleInsert('activity_log', log)
}

const saveFinishEventLog = async (races) => {
  const raceLogs = createFinishEventLog(races);
  if(raceLogs.error.length > 0) return { error: responseMsg('finish_event').ERROR_CREATING_LOG }
  delete raceLogs.error;
  return await helperService.insert('activity_log', raceLogs.logs)
}

const createFinishEventLog = (races, logs = [], error = []) => {
  if(races.length === 0) return { error, logs };
  let currentRace = races[0];
  let log = new ActivityLog({
    user_id: currentRace.user_id,
    reference_id: currentRace.reference_id,
    log_type: 'finish_event',
    description: CONSTANTS().finish_event(currentRace.name)
  })

  error = [...error, ...log.error]
  delete log.error;
  logs.push(log)

  races.shift()
  return createFinishEventLog(races, logs, error)
}

const getPersonalLogs = async (authUserId, limit, offset, type) => {
  try {
    let filter = type ? `AND log_type = '${type}'` : ''
    const query = `SELECT al.*, p.avatar_url FROM activity_log al
                  LEFT JOIN person p ON p.user_id = al.user_id
                  WHERE al.user_id = ? ${filter} ORDER BY created_at DESC LIMIT ? OFFSET ?;`
    const data = await pool.query(query, [authUserId, limit, offset])
    return { status: 200, data, count: data.length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getFriendsMelogs = async (authUserId, limit, offset, type) => {
  try {
    let filter = type ? `AND log_type = '${type}'` : ''
    const query = `SET @auth_user := ?;
                  SELECT al.*, p.avatar_url, p.first_name, p.last_name,
                    IF(al.user_id =  @auth_user, 1, 0) as is_me FROM activity_log al
                  LEFT JOIN person p ON p.user_id = al.user_id
                  LEFT JOIN user u ON u.id = al.user_id
                  WHERE al.is_public = 1 AND (
                    al.user_id = @auth_user 
                    OR al.user_id IN (
                      SELECT relating_id FROM user_relation WHERE related_id = @auth_user AND type = 'follow'
                    )
                  )
                  ${filter}
                  ORDER BY al.created_at DESC LIMIT ? OFFSET ?;`
    const data = await pool.query(query, [authUserId, limit, offset])
    // al.user_id IN (
    // SELECT related_id FROM user_relation WHERE relating_id = @auth_user
    // ) AND al.user_id IN (
    // SELECT relating_id FROM user_relation WHERE related_id = @auth_user )))
    return { status: 200, data: data[1], count: data[1].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const createSprint = async (sprint) => {
  const sprintRes = await helperService.singleInsert('sprint', sprint)
  if(sprintRes.error) return sprintRes;
  let { distance, duration, user_id } = sprint
  try {
    const query = `UPDATE sprint_stats SET total_distance = @distance:= total_distance + ?,
                  total_duration = @duration:= total_duration + ?,
                  total_runs = total_runs + 1, average_pacing = IF(@duration = 0 OR @distance = 0, NULL, SEC_TO_TIME((@duration / @distance) /1000) )
                  WHERE user_id = ?;`
    await pool.query(query, [distance, duration, user_id ])
    return { status: 200 }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const updateRaceProgress = async (raceSprints, sprint) => {
  if(raceSprints.length === 0) return {}
  const rsRes = await helperService.insert('race_sprint', raceSprints)
  if(rsRes.error) return rsRes;

  const updateRace = await updateUserRaces(raceSprints, sprint)
  if(updateRace.error) return updateRace;

  if(updateRace.completedRaces.length > 0){
    const onFinishRes = await this.onFinishRace(updateRace.completedRaces)
    if(onFinishRes.error) return onFinishRes;
  }
  return {}
}

exports.onFinishRace = async (completedRaces) => {
  const badgeRes = await createBadge(Object.assign([], completedRaces ));
  if(badgeRes.error) return badgeRes;
  return await saveFinishEventLog(Object.assign([], completedRaces ));
}
