const gender = ['Male', 'Female']

const ProfilePresenter = function (data)  {
  this.user_id = data.user_id
  this.active = data.active
  this.email = data.email
  this.role = data.role
  this.bib_number = data.bib_number
  this.first_name = data.first_name
  this.last_name = data.last_name
  this.birthdate = data.birthdate
  this.avatar_url = data.avatar_url
  this.gender = gender[data.gender]
  this.address_line = data.address_line 
  this.city = data.city 
  this.province = data.province 
  this.zipcode = data.zipcode 
  this.last_login_date = data.last_login_date,
  this.created_at = data.created_at
  this.updated_at = data.updated_at
}

module.exports = ProfilePresenter