
exports.up = function(knex) {
  return knex.schema.table('user_device', function (table) {
    table.string('id').notNullable()
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('user_device', function (table) {
    table.dropColumn('id')
  })
};
