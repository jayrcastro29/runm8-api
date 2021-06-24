
exports.up = function(knex) {
  return knex.schema.table('participant', function (table) {
    table.string('barangay').notNullable();
    table.string('country', 255).notNullable();
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('participant', function (table) {
    table.dropColumn('barangay')
    table.dropColumn('country')
  })
};
