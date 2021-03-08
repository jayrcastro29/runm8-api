
const UserDevice = require('../model/user_device')
const helperService = require('../services/helperService')
const responseMsg = require('../helper/response')
const firebase = require('../config/firebase')

exports.saveDeviceInfo = async (req, res) => {
  let user_id = req.currentUser.id;
  let { token, id } = req.body;
  const device = new UserDevice({ id, token, user_id })
  if(device.error.length > 0) return res.status(422).send({ error: device.error, status: 422 })

  delete device.error;
  const query = `WHERE id = ? AND user_id = ?`
  const currentDevice = await helperService.getByQuery('user_device', query, [id, user_id])
  if(currentDevice.error && currentDevice.error.status === 500){
    return res.status(currentDevice.error.status).send(currentDevice)
  }

  if(currentDevice.data){
    const updateQ = `WHERE id = ? AND user_id = ?`
    const updateRes = await helperService.updateByQuery('user_device', { token }, updateQ, [id, user_id])
    if(updateRes.error) return res.status(updateRes.error.status).send(updateRes)
    return res.status(200).send(responseMsg().DEVICE_UPDATED_SUCCESSFULLY)
  }

  const saveRes = await helperService.singleInsert('user_device', device)
  if(saveRes.error) return res.status(saveRes.error.status).send(saveRes)

  const respo = await firebase.subscribeTokens({ tokens: [token], topic: 'all_users' })
  res.status(200).send(responseMsg().DEVICE_SAVED_SUCCESSFULLY)
}

exports.deleteDevice = async (req, res) => {
  let { id } = req.currentUser;
  let { token } = req.params;

  const query = `WHERE token = ? AND user_id = ?`
  const currentDevice = await helperService.getByQuery('user_device', query, [token, id])
  if(currentDevice.error){
    if(currentDevice.error.status === 500) return res.status(currentDevice.error.status).send(currentDevice)
    return res.status(404).send(responseMsg(`User token`).NOT_EXIST)
  }

  const deleteRes = await helperService.deleteByQuery('user_device', query, [token, id])
  if(deleteRes.error) return res.status(deleteRes.error.status).send(deleteRes)
  const respo = await firebase.unsubscribeTokens({ tokens: [token], topic: 'all_users' })

  res.status(200).send(responseMsg().DEVICE_DELETED_SUCCESSFULLY)
}
