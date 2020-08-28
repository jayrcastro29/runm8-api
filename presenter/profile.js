const gender = ['Male', 'Female']

const ProfilePresenter = function (data)  {
  this.data = {
    user_id: data.user_id,
    active: data.active,
    email: data.email,
    role: data.role,
    bib_number: data.bib_number,
    first_name: data.first_name,
    last_name: data.last_name,
    birthdate: data.birthdate,
    avatar_url: data.avatar_url,
    gender: gender[data.gender],
    address_line: data.address_line ,
    city: data.city ,
    province: data.province ,
    zipcode: data.zipcode ,
    last_login_date: data.last_login_date,
    created_at: data.created_at,
    updated_at: data.updated_at
  },
  this.status = 200
}

module.exports = ProfilePresenter