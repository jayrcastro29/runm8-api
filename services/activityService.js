const pool = require('../config/db');
const responseMsg = require('../helper/response');
const BadgeList = require('../model/badge_list');
const ActivityLog = require('../model/activity_log');
const ParticipantRewardList = require('../model/participant_reward_list');
const eventRegService = require('./eventRegService')
const eventService = require('./eventService')
const helperService = require('./helperService')
const pointService = require('./pointService')
const CONSTANTS = require('../helper/constants')

exports.createSprint = async (sprint) => {
  delete sprint.error;

  const isPublic = sprint.is_public;
  delete sprint.is_public;

  const sprintRes = await helperService.singleInsert('sprint', sprint)
  if(sprintRes.error) return sprintRes;

  const updateRace = await updateUserRaces(sprint)
  if(updateRace.error) return updateRace;

  const runLog = await createRunEventLog(sprint, isPublic);
  if(runLog.error) return runLog;

  if(updateRace.completedRaces.length > 0){
    const badgeRes = await createBadge(Object.assign([], updateRace.completedRaces ));
    if(badgeRes.error) return badgeRes;
    const finishLogs = await saveFinishEventLog(Object.assign([], updateRace.completedRaces ));
    if(finishLogs.error) return finishLogs;
  }

  const point = await pointService.checkRunningPoint(sprint)
  if(point.error) return point;

  return {...responseMsg().SPRINT_CREATED_SUCCESSFUL, earned_points: point.points }
}

exports.getAllSprints = async (authUserId, limit, offset) => {
  try {
    const query = `SELECT * FROM sprint WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?;`
    const data = await pool.query(query, [authUserId, limit, offset]);
    return { status: 200, data, count: data.length }
  } catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.joinEvent = async (eventParam, participant, race, rewards, authUser) => {
  delete eventParam.error;
  delete participant.error;
  delete race.error;

  let { event_id, event_category_id, event_package_id } = eventParam;
  const eventCategoryPack = await eventRegService.getEventCategoryPackage(event_id, event_category_id, event_package_id);
  if(eventCategoryPack.error) return eventCategoryPack;

  const regData = await eventRegService.getUserRegistration(eventParam.event_id, eventParam.user_id)
  if(regData.error || regData.status === 202) return regData;

  const rewardData = await createParticipantRewards(event_package_id, participant.id, rewards)
  if(rewardData.error) return rewardData;

  eventParam.is_registered = eventCategoryPack.data.package_fee === 0
  const joinRes = await eventRegService.createEventRegistration(eventParam);
  if(joinRes.error) return joinRes;

	const participantRes = await helperService.singleInsert('participant', participant)
  if(participantRes.error) return participantRes;

	const raceREs = await helperService.singleInsert('race', race)
  if(raceREs.error) return raceREs;

  if(rewardData.list){
    const rewardRes = helperService.insert('participant_reward', rewardData.list)
    if(rewardRes.error) return rewardRes;
  }

  if(eventParam.is_registered){
    const logRes = await createJoinEventLog(eventParam.user_id, eventCategoryPack.data);
    if(logRes.error) return logRes;
    return responseMsg().EVENT_REGISTRATION_SUCCESSFUL
  }
  
  const emailRes = await sendInstructionEmail(joinRes.registration_number, authUser);
  if(emailRes.error) return emailRes;

  return responseMsg().EVENT_REGISTRATION_PENDING
}

exports.getActivityLogs = async (authUserId, limit, offset, filters) => {
  if(filters.scope === 'everyone') return await getFriendsMelogs(authUserId, limit, offset, filters.type)
  return await getPersonalLogs(authUserId, limit, offset, filters.type)
}

exports.getEventSprints = async (userId, eventId, limit, offset) => {
  try {
    const query = `SET @user_id := ?, @event_id := ?;
                  SELECT s.* FROM sprint s LEFT JOIN event e ON s.created_at >= e.start_date AND s.created_at <= e.end_date
                  LEFT JOIN event_registration er ON er.event_id = e.id
                  LEFT JOIN race r ON r.event_registration_id = er.id
                  WHERE (s.user_id = @user_id AND er.user_id = @user_id AND e.id = @event_id AND UTC_TIMESTAMP() >= e.start_date AND UTC_TIMESTAMP() <= e.end_date)
                  AND ((r.is_completed = 1 AND s.created_at <= r.completed_at) OR (r.is_completed = 0 AND r.completed_at is NULL))
                  ORDER BY s.created_at DESC LIMIT ? OFFSET ?;

                  SELECT ROUND(COALESCE(SUM(s.distance), 0), 2) as total_distance, ROUND(COALESCE(AVG(s.pacing), 0), 2) as average_pacing
                  FROM sprint s LEFT JOIN event e ON s.created_at >= e.start_date AND s.created_at <= e.end_date
                  LEFT JOIN event_registration er ON er.event_id = e.id
                  LEFT JOIN race r ON r.event_registration_id = er.id
                  WHERE s.user_id = @user_id AND er.user_id = @user_id AND e.id = @event_id AND UTC_TIMESTAMP() >= e.start_date AND UTC_TIMESTAMP() <= e.end_date
                  ORDER BY s.created_at DESC;`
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

const createParticipantRewards = async (packageId, participantId, paramRewards) => {
  const rewards = await eventService.getRewardsByPackageId(packageId);
  if(rewards.error) return rewards

  if(rewards.data.length === 0) return null
  if(!paramRewards || typeof paramRewards !== 'object' || Object.keys(paramRewards).length === 0 ){
    return { error: { status: 422, error: [responseMsg('package.rewards').FIELD_REQUIRE] } }
  }

  const err = await validateParticipantRewards( Object.assign([], rewards.data), Object.assign([], paramRewards) )
  if(err.error) return err

  let rewardParam = rewards.data.map(reward => { return { reward_id: reward.id, attributes: paramRewards[reward.id] } })
  const participantRewards = new ParticipantRewardList({ list: rewardParam, participant_id: participantId })

  if(participantRewards.error.length > 0 ) return { error: { status: 422, error: participantRewards.error }}
  delete participantRewards.error;
  return participantRewards;
}

const validateParticipantRewards = async (rewards, paramRewards, error = []) => {
  if(rewards.length === 0) return error.length > 0 ? { error: { status: 422, error } } : {}

  let currentReward = rewards[0]
  let userReward = paramRewards[currentReward.id]

  const attrs = await eventService.getRewardAttrByRewardId(currentReward.id)
  if(attrs.error) return attrs;

  if(attrs.data.length !== 0){
    if(!userReward){
      error.push( { field: 'reward.attribute', message: `Attribute for reward id '${currentReward.id}' is required.` })
    }else{
      if(userReward.constructor !== ({}).constructor) {
        error.push( { field: 'reward.attribute', message: `Invalid object data for reward id '${currentReward.id}'.` })
      }else{
        const attrError = await validateRewardAttribute(attrs.data, userReward, currentReward.id)
        error = [...error, ...attrError]
      }
    }
  }

  rewards.shift();
  return validateParticipantRewards(rewards, paramRewards, error)
}

const validateRewardAttribute = (rewardAttr, userAttr, rewardId, error = []) => {
  rewardAttr.map((attr) => {
    if(!userAttr[attr.name]){
      error.push({ field: 'reward.attribute', message: `Attribute '${attr.name}' for reward '${rewardId}' is required.` })
    }else{
      if(!JSON.parse(attr.options).includes(userAttr[attr.name])){
        error.push({ field: 'reward.attribute', message: `Invalid '${attr.name}' for reward id '${rewardId}'.` })
      }
    }
  })
  return error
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

const createJoinEventLog = async (userId, event) => {
  const logs = new ActivityLog({
    user_id: userId,
    reference_id: event.id,
    log_type: 'join_event',
    description: CONSTANTS().join_event(event.name)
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
                  WHERE al.is_public = 1 AND
                      ( al.user_id = @auth_user OR
                        (
                          al.user_id IN (
                            SELECT follower_id FROM user_relation WHERE user_id = @auth_user
                          ) AND al.user_id IN (
                            SELECT user_id FROM user_relation WHERE follower_id = @auth_user
                          )
                        )
                      )
                  ${filter}
                  ORDER BY al.created_at DESC LIMIT ? OFFSET ?;`
    const data = await pool.query(query, [authUserId, limit, offset])
    return { status: 200, data: data[1], count: data[1].length }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const sendInstructionEmail = async (regNumber, authUser) => {
  let mail = { // monkey patch
    receiver: authUser.email,
    subject: 'Complete Event Registration',
    text_body:`Your Registration Number ${regNumber}
              Please follow the steps:
              1: Pay through gcash send to 09123456789`
  }
  return await emailService.sendEmail(mail)
}
