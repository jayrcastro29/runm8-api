
exports.up = function(knex) {
  return knex.schema.table('sprint_submission', function (table) {
    table.string('activity_type').notNullable().defaultTo('run');
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('sprint_submission', function (table) {
    table.dropColumn('activity_type')
  })
};
