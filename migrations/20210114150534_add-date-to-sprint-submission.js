
exports.up = function(knex) {
  return knex.schema.table('sprint_submission', function (table) {
    table.datetime('run_date')
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('sprint_submission', function (table) {
    table.dropColumn('run_date')
  })
};
