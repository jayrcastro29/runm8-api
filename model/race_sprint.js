const Validation = require('../helper/validation')

const RaceSprint = function (raceSprint){
  this.race_id = raceSprint.race_id
  this.sprint_id = raceSprint.sprint_id
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.race_id, self.error, 'race_id' ).required().notEmpty()
  new Validation(self.sprint_id, self.error, 'sprint_id' ).required().notEmpty()
}

module.exports = RaceSprint
