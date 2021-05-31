const Validation = require('../helper/validation')

const SprintSummary = function (sprintSummary){
  this.user_id = sprintSummary.user_id
  this.run_distance = sprintSummary.run_distance || 0
  this.run_duration = sprintSummary.run_duration || 0
  this.run_pacing = null
  this.total_runs = sprintSummary.total_runs || 0
  this.year = new Date().getFullYear()
  this.ride_distance = sprintSummary.ride_distance || 0
  this.ride_duration = sprintSummary.ride_duration || 0
  this.ride_pacing = null
  this.total_rides = sprintSummary.total_rides || 0
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.user_id, self.error, 'user_id' ).required().notEmpty()
}

module.exports = SprintSummary
