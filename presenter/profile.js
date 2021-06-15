const ProfilePresenter = function (data)  {
  this.data = {
    user_id: data.user_id,
    active: data.active,
    is_fb_login: data.is_fb_login,
    is_apple_id_login: data.is_apple_id_login,
    email: data.email,
    role: data.role,
    bib_number: data.bib_number,
    first_name: data.first_name,
    last_name: data.last_name,
    birthdate: data.birthdate,
    avatar_url: data.avatar_url,
    gender: data.gender,
    mobile_number: data.mobile_number,
    address_line: data.address_line,
    barangay: data.barangay,
    city: data.city,
    province: data.province,
    zipcode: data.zipcode,
    country: data.country,
    last_login_date: data.last_login_date,
    followers: data.followers,
    following: data.following,
    is_following: data.is_following,
    blocked: data.blocked
  },
  this.status = 200
}

module.exports = ProfilePresenter