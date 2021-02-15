const helper = require('../../helper')
const helperService = require('../../services/helperService')
const contentService = require('../../services/contentService')
const responseMsg = require('../../helper/response')
const BankDetail = require('../../model/bank_detail')

exports.createBankDetails = async (req, res) => {
  const bank = new BankDetail(req.body);
  if(bank.error.length > 0) return res.status(422).send({ error: bank.error, status: 422 })

  const bankType = await helperService.getByField('bank_type', 'id', bank.bank_type_id);
  if(bankType.error) return res.status(bankType.error.status).send(bankType)

  delete bank.error;
  const insertRes = await helperService.singleInsert('bank_detail', bank)
  if(insertRes.error) return res.status(insertRes.error.status).send(insertRes)

  return res.send(responseMsg().BANK_DETAILS_CREATED)
}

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
