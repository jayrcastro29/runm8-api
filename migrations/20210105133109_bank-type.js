
exports.up = function(knex) {
  return knex.schema
    .createTable('bank_type', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('name').notNullable();
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('bank_type')
};
