
exports.up = function(knex) {
  return knex.schema.table('person', function (table) {
    table.string('birthdate', 255).alter();
    table.string('gender', 255).alter();
  })
};

exports.down = function(knex) {
  return knex.schema.table('person', function (table) {
    table.string('birthdate', 255).notNullable();
    table.string('gender', 255).notNullable();
  })
};
