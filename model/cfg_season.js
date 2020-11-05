const { v4: uuidv4 } = require('uuid');
const Validation = require('../helper/validation')

const CfgSeason = function (config){
  this.id = uuidv4()
  this.season_days = config.season_days
  this.off_season_duration = config.off_season_duration
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validateInsert(this)
}

const validateInsert = (self) => {
  new Validation(self.name, self.error, 'name').required().notEmpty()
  new Validation(self.start_date, self.error, 'start_date').required().date()
  new Validation(self.end_date, self.error, 'end_date').required().date()
}

module.exports = CfgSeason
