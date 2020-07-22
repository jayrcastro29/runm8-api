
module.exports = {
  isPassword: function (password) {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[$@$!%*?&#])[A-Za-z\d$@$!%*?&]{8,50}/;
    return regex.test(password)
  }
}