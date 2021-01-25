
exports.up = function(knex) {
  return knex.schema.table('sprint_submission', function (table) {
    table.string('remark', 500)
  }).then(function(){
    return knex('sprint_submission').update({ remark: 'Invalid Image' })
      .where('status', 'rejected')
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('sprint_submission', function (table) {
    table.dropColumn('remark')
  })
};
