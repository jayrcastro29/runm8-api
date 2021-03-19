const Validation = require('../helper/validation')

const SprintRoute = function (sub){
  this.sprint_id = sub.sprint_id
  this.route_url = sub.route_url
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.sprint_id, self.error, 'sprint_id').required().notEmpty()
  new Validation(self.route_url, self.error, 'route_url' ).URL().required().notEmpty()
}

module.exports = SprintRoute