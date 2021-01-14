
exports.up = function(knex) {
  return knex.schema.table('sprint_submission', function (table) {
    table.string('run_date').notNullable().defaultTo('published');
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('sprint_submission', function (table) {
    table.dropColumn('run_date')
  })
};
