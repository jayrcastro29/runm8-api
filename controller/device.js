
const UserDevice = require('../model/user_device')
const helperService = require('../services/helperService')
const responseMsg = require('../helper/response')

exports.saveDeviceInfo = async (req, res) => {
  let { id } = req.currentUser;
  let { token } = req.body;
  const device = new UserDevice({ token, user_id: id })
  if(device.error.length > 0) return res.status(422).send({ error: device.error, status: 422 })

  delete device.error;
  const currentDevice = await helperService.getByField('user_device', 'token', token)
  if(currentDevice.error && currentDevice.error.status === 500){
    return res.status(currentDevice.error.status).send(currentDevice)
  }

  if(currentDevice.data) return res.status(200).send(responseMsg().EXISTING_DEVICE_TOKEN)

  const saveRes = await helperService.singleInsert('user_device', device)
  if(saveRes.error) return res.status(saveRes.error.status).send(saveRes)
  res.status(200).send(responseMsg().DEVICE_SAVED_SUCCESSFULLY)
}

exports.deleteDevice = async (req, res) => {
  let { id } = req.currentUser;
  let { token } = req.params;

  const currentDevice = await helperService.getByField('user_device', 'token', token)
  if(currentDevice.error){
    if(currentDevice.error.status === 500) return res.status(currentDevice.error.status).send(currentDevice)
    return res.status(404).send(responseMsg(`Device with token '${token}'`).NOT_EXIST)
  }

  const query = `WHERE token = ? AND user_id = ?`
  const deleteRes = await helperService.deleteByQuery('user_device', query, [token, id])
  if(deleteRes.error) return res.status(deleteRes.error.status).send(deleteRes)
  res.status(200).send(responseMsg().DEVICE_DELETED_SUCCESSFULLY)
}
