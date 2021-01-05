const BankType = require('../model/bank_type');
const BankDetail = require('../model/bank_detail');

const type = [
  {
    name: 'Digital Wallet'
  },
  {
    name: 'Bank Account'
  }
]

const bankTypes = type.map((type) => {
  let temp = new BankType(type)
  delete temp.error
  return temp;
})

const details = [
  {
    bank_type_id: bankTypes[0].id,
    bank_name: 'Gcash',
    account_number: '09154008463',
    account_name: 'Marielle Kervinne Lavapie',
    active: 1
  },
  {
    bank_type_id: bankTypes[0].id,
    bank_name: 'Paymaya',
    account_number: '09154008463',
    account_name: 'Marielle Kervinne Lavapie',
    active: 1
  },
  {
    bank_type_id: bankTypes[1].id,
    bank_name: 'ING Bank',
    account_number: '642465439231',
    account_name: 'Marielle Kervinne Lavapie',
    active: 1
  }
]

const bankDetails = details.map((detail) => {
  let temp = new BankDetail(detail)
  delete temp.error
  return temp;
})

exports.seed = function(knex) {
  return knex.select('id').table('bank_type').then(function(data) {
    if(data.length > 0) return // return if table has data
    return knex('bank_type').insert(bankTypes)
      .then(() => {
        return knex('bank_detail').insert(bankDetails)
      })
  })
};
