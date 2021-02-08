
exports.up = function(knex) {
  return knex.schema.table('client_info', function (table) {
    table.string('ios_version').notNullable().defaultTo('1.0.0');
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('client_info', function (table) {
    table.dropColumn('ios_version')
  })
};
