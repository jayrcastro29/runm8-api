const responseMsg = require('../helper/response');
const RunningPoint = require('../model/running_point');
const UserPoint = require('../model/user_point');
const UserPointPresenter = require('../presenter/user_point')
const helperService = require('../services/helperService')
const profileServices = require('../services/profileServices')
const pool = require('../config/db')

exports.getUserPoints = async (userId) => {
  try {
    const query = `SELECT * FROM user_point WHERE user_id = ?`
    const data = await pool.query(query, userId)
    const upPresenter = new UserPointPresenter(data[0])
    return upPresenter
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

exports.checkRunningPoint = async (sprint) => {
  const authUserId = sprint.user_id
  const userStat = await profileServices.getStats(authUserId);
  if(userStat.error) return userStat

  let currentDistance = userStat.data.total_distance;
  let lastDistance = 0;  // initialize last distance
  let rewardPoint = new RunningPoint({}).point // initialize point
  const runningPoint = await getRunningPoint(authUserId);
  if(runningPoint.error){
    if(runningPoint.error.status === 500) return runningPoint;
    const runningPtRes = await initializeRunningPoint(authUserId)
    if(runningPtRes.error) return runningPtRes
  }else{
    lastDistance = runningPoint.data.last_distance
    rewardPoint = runningPoint.data.point  
  }

  const earned = isPointEarned(currentDistance, lastDistance, rewardPoint);
  if(earned.points === 0) return { status: 200, points: 0 }
  const updateRP = updateRunningPoint(authUserId, earned.lastDistance);
  const updateUP = createOrUpdateUserPoint(authUserId, earned.points)
  return Promise.all([updateRP, updateUP]).then((data) => {
    if(data[0].error || data[1].error) return { error: responseMsg().USERPOINT_UPDATE_ERROR }
    return { status: 200, points: earned.points }
  })
}

exports.decreaseUserPoints = async (userId, points) => {
  try {
    const query = `SET @points:= ?;
                  UPDATE user_point SET remaining_points = remaining_points - @points,
                  used_points = used_points + @points WHERE user_id = ?;`
    await pool.query(query, [points, userId])
    return { status: 200 }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}


const getRunningPoint = async (id) => {
  try {
    const data = await pool.query(`SELECT * FROM running_point WHERE user_id = ?`, [id])
    if(data.length === 0) return { error: responseMsg('Running exp').NOT_EXIST }
    return { data: data[0], status: 200 }
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const initializeRunningPoint = async (userId, distance) => {
  const runningPt = new RunningPoint({ user_id: userId, last_distance: distance })
  if(runningPt.error.length > 0) return { error: { status: 500, error: runningPt.error } }

  delete runningPt.error;
  return await helperService.singleInsert('running_point', runningPt)
}

const isPointEarned = (currentDistance, lastDistance, rewardPoint) => {
  let distance = currentDistance - lastDistance;
  let points = 0;
  if(distance >= 10){
    points = Math.floor((distance/10)) * rewardPoint;
    lastDistance = currentDistance - (distance % 10)
  }
  return { points, lastDistance }
}

const updateRunningPoint = async (userId, lastDistance) => {
  try {
    const query = `UPDATE running_point SET last_distance = ? WHERE user_id = ?`
    return await pool.query(query, [lastDistance, userId])
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const increaseUserPoint = async (userId, pointAdded) => {
  try {
    const query = `SET @points := ?;
                  UPDATE user_point SET total_accumulated_points = total_accumulated_points + @points,
                  remaining_points = remaining_points + @points WHERE user_id = ?`
    return await pool.query(query, [pointAdded, userId])
  } catch (error) {
    return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const createOrUpdateUserPoint = async (userId, pointAdded) => {
  const point = await helperService.getByField('user_point', 'user_id', userId)
  if(point.error){
    if(point.error.status === 500) return point
    const userPoint = new UserPoint({ user_id: userId, point: pointAdded })
    if(userPoint.error.length > 0) return { error: { status: 500, error: userPoint.error} }
    delete userPoint.error
    return await helperService.singleInsert('user_point', userPoint)
  }
  return await increaseUserPoint(userId, pointAdded)
}
