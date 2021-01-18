
exports.up = function(knex) {
  return knex.schema.table('sprint_submission', function (table) {
    table.string('remark', 500)
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('sprint_submission', function (table) {
    table.dropColumn('remark')
  })
};
