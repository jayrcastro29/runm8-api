const { v4: uuidv4 } = require('uuid');
const dotenv = require('dotenv');
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;
const User = require('../model/user');
const Person = require('../model/person');
const Address = require('../model/address');

const info = {
  id: uuidv4(),
  email: env.ADMIN_EMAIL,
  password: env.ADMIN_PASSWORD,
  password_confirmation: env.ADMIN_PASSWORD,
  role: 'admin',
  active: 1,
  first_name: 'Admin',
  last_name: 'Admin',
  birthdate: '1997-10-26',
  gender: 'male',
  mobile_number: '+639111111111',
  avatar_url: '',
  address_line: 'Cluster 36, Cambridge Condominium',
  city: 'Cainta',
  province: 'Rizal',
  zipcode: 1111
}

const user = new User(info).validateInsert()
const person = new Person({...info, user_id: user.id }).validateInsert()
const address = new Address({...info, user_id: user.id }).validateInsert()

delete user.error;
delete person.error;
delete address.error;

exports.seed = function(knex) {
  return knex.select('id').table('user').then(function(data) {
    if(data.length > 0) return // return if table has data
    return knex('user').insert([user])
    .then(function () {
      return Promise.all(
        [{ table: 'person', data: person },
        { table: 'address', data: address }].map( (seed) => {
          return knex(seed.table).insert([seed.data]);
        })
      )
    })
  })
};
