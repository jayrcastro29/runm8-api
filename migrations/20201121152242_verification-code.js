
exports.up = function(knex) {
  return knex.schema
    .createTable('verification_code', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('user_id', 255).notNullable();
      table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.integer('code').notNullable();
      table.datetime('expiration')
      table.string('code_type').notNullable();
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('verification_code')
};
