
exports.up = function(knex) {
  return knex.schema.table('sprint_stats', function (table) {
    table.increments('id')
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('sprint_stats', function (table) {
    table.dropColumn('id')
  })
};
