
const helperService = require('../services/helperService')
const ClientInfo = require('../model/client_info')
const pool = require('../config/db')
const responseMsg = require('../helper/response')

exports.createClientInfo = async (req, res) => {
  const clientInfo = new ClientInfo(req.body).validateInsert()
  if(clientInfo.error.length > 0) return res.status(422).send({ error: clientInfo.error, status: 422 })

  const appInfo = await getClientInfo();
  if(appInfo.error) return res.status(appInfo.status).send(appInfo)
  if(appInfo.data.length > 0) return res.status(409).send(responseMsg('Client info').ALREADY_EXIST )

  delete clientInfo.error;
  const version = await helperService.singleInsert('client_info', clientInfo)
  if(version.error) return res.status(version.error.status).send(version)
  res.status(200).send({})
}

exports.updateClientInfo = async (req, res) => {
  const clientInfo = new ClientInfo(req.body).validateUpdate()
  if(clientInfo.error.length > 0) return res.status(422).send({ error: clientInfo.error, status: 422 })

  delete clientInfo.error;
  try {
    await pool.query('UPDATE client_info SET ?', [clientInfo])
    return res.status(200).send({})
  } catch (error) {
		return res.status(500).send({ error: error.sqlMessage, status: 500 })
  }
}

exports.getClientInfo = async (req, res) => {
  const appInfo = await getClientInfo();
  const data = appInfo.data.length > 0 ? appInfo.data[0] : {} ;
  res.status(appInfo.status).send({ status: 200, data })
}

const getClientInfo = async () => {
  try {
    const data = await pool.query('SELECT * FROM client_info')
    return { status: 200, data }
  } catch (error) {
		return res.status(500).send({ error: error.sqlMessage, status: 500 })
  }
}
