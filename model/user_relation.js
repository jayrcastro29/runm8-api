const Validation = require('../helper/validation')

const UserRelation = function (relation){
  this.user_id = relation.user_id
  this.following_user_id = relation.following_user_id
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validateInsert(this)
}

const validateInsert = (self) => {
  new Validation(self.user_id, self.error, 'user_id').required().notEmpty()
  new Validation(self.following_user_id, self.error, 'following_user_id').required().notEmpty()
}

module.exports = UserRelation
