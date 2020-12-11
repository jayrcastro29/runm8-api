const Validation = require('../helper/validation')

const UserRelation = function (relation){
  this.related_id = relation.related_id
  this.relating_id = relation.relating_id
  this.type = relation.type || 'follow'
  this.created_at = new Date()
  this.updated_at = new Date()
  this.error = []
  validateInsert(this)
}

const validateInsert = (self) => {
  new Validation(self.related_id, self.error, 'related_id').required().notEmpty()
  new Validation(self.relating_id, self.error, 'relating_id').required().notEmpty()
  new Validation(self.type, self.error, 'type').required().relationType()
}

module.exports = UserRelation
