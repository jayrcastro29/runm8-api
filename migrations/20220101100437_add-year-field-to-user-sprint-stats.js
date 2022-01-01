
exports.up = function(knex) {
  return knex.schema.table('sprint_stats', function (table) {
    table.string('year', 4).notNullable().defaultTo('2021');
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('sprint_stats', function (table) {
    table.dropColumn('year')
  })
};
