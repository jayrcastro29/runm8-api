
exports.up = function(knex) {
  return knex.schema.table('address', function (table) {
    table.string('barangay').notNullable();
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('address', function (table) {
    table.dropColumn('barangay')
  })
};
