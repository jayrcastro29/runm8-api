const Validation = require('../helper/validation')

const SprintSummary = function (sprintSummary){
  this.user_id = sprintSummary.user_id
  this.total_distance = sprintSummary.total_distance || 0
  this.total_duration = sprintSummary.total_duration || 0
  this.total_runs = sprintSummary.total_runs || 0
  this.average_pacing = null
  this.year = new Date().getFullYear();
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.user_id, self.error, 'user_id' ).required().notEmpty()
}

module.exports = SprintSummary
