
exports.up = function(knex) {
  return knex.schema.table('event_category', function (table) {
    table.string('type').notNullable().defaultTo('run');
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('event_category', function (table) {
    table.dropColumn('type')
  })
};
