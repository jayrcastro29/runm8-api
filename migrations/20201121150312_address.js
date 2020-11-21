
exports.up = function(knex) {
  return knex.schema
    .createTable('address', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('user_id', 255).notNullable();
      table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('address_line', 255).notNullable();
      table.string('city', 255).notNullable();
      table.string('province', 255).notNullable();
      table.string('zipcode', 255).notNullable();
      table.string('country', 255).notNullable();
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('address')
};
