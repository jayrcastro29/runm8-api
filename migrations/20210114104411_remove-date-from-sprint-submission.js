
exports.up = function(knex) {
  return knex.schema.table('sprint_submission', function (table) {
    table.dropColumn('date')
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('sprint_submission', function (table) {
    table.string('date').notNullable().defaultTo('published');
  })
};
