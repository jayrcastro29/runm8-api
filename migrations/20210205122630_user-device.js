
exports.up = function(knex) {
  return knex.schema
    .createTable('user_device', function (table) {
      table.string('token', 255).primary().notNullable();
      table.string('user_id').notNullable().references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('user_device')
};
