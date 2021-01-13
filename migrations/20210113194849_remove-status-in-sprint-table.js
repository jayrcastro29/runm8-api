
exports.up = function(knex) {
  return knex.schema.table('sprint', function (table) {
    table.dropColumn('status')
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('sprint', function (table) {
    table.string('status').notNullable().defaultTo('published');
  })
};
