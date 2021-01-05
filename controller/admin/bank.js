const helper = require('../../helper')
const helperService = require('../../services/helperService')
const contentService = require('../../services/contentService')
const responseMsg = require('../../helper/response')

exports.getAllByType = async (req, res) => {
  const bankTypes = await helperService.getAllFromTable('*', 'bank_type')
  if(bankTypes.error) return res.status(bankTypes.error.status).send(bankTypes)

  const bankingDetails = await getDetailsByType(bankTypes.data);
  if(bankingDetails.error) return res.status(bankingDetails.status).send(bankingDetails)
  res.send({ data: bankingDetails.data, status: 200 })
}

const getDetailsByType = async (types = [], data = []) => {
  if(types.length === 0) return { data };
  const temp = await helperService.getAllFromTable('*', 'bank_detail', `WHERE bank_type_id = ?`, [types[0].id]);
  if(temp.error) return { error, status: 500 }

  data.push({
    type: types[0].name,
    banks: temp.data
  })

  types.shift()
  return await getDetailsByType(types, data)
}