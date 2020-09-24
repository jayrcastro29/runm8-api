const Validation = require('../helper/validation')

const UserRelation = function (relation){
  this.follower_id = relation.follower_id
  this.user_id = relation.user_id
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validateInsert(this)
}

const validateInsert = (self) => {
  new Validation(self.follower_id, self.error, 'follower_id').required().notEmpty()
  new Validation(self.user_id, self.error, 'user_id').required().notEmpty()
}

module.exports = UserRelation
