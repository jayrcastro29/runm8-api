const Badge = require('../model/badge')
const Validation = require('../helper/validation')

const BadgeList = function (badges, badge_type){
  this.list = []
  this.badges = badges
  this.badge_type = badge_type
  this.error = []
  validate(this)
}

const validate = (self) => {
  new Validation(self.badges, self.error, 'badges').required().array()
  new Validation(self.badge_type, self.error, 'badge_type').badgeType().required()
  if(self.error.length > 0) return
  getList(self)
}

const getList = (self) => {
  if (self.badges.length === 0) return

  let badge = new Badge({...self.badges[0], badge_type: self.badge_type })
  self.badges.shift()
  self.error = [...self.error, ...badge.error]
  delete badge.error;

  self.list.push(badge)
  getList(self)
}

module.exports = BadgeList
