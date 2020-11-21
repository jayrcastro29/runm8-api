
exports.up = function(knex) {
  return knex.schema
    .createTable('person', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('user_id', 255).notNullable();
      table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('first_name', 255).notNullable();
      table.string('last_name', 255).notNullable();
      table.string('birthdate', 255).notNullable();
      table.string('avatar_url', 4000);
      table.string('avatar_key', 255)
      table.string('gender', 255).notNullable();
      table.string('mobile_number', 255).notNullable();
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('person')
};
