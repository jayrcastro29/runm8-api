
exports.up = function(knex) {
  return knex.schema.table('sprint', function (table) {
    table.dropColumn('start_location');
    table.dropColumn('end_location');
    table.string('type').defaultTo('outdoor')
  })
};

exports.down = function(knex) {
  return knex.schema.table('sprint', function (table) {
    table.string('start_location')
    table.string('end_location')
    table.dropColumn('type');
  })
};
