
exports.up = function(knex) {
  return knex.schema
    .createTable('social_login', function (table) {
      table.string('user_id', 255).notNullable();
      table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('provider_key').notNullable();
      table.string('provider_type').notNullable();
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('social_login')
};
