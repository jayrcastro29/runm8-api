const Validation = require('../helper/validation')

const ManualSprint = function (raceSprint){
  this.sprint_submission_id = raceSprint.sprint_submission_id
  this.sprint_id = raceSprint.sprint_id
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.sprint_submission_id, self.error, 'sprint_submission_id' ).required().notEmpty()
  new Validation(self.sprint_id, self.error, 'sprint_id' ).required().notEmpty()
}

module.exports = ManualSprint
