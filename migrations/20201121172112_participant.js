
exports.up = function(knex) {
  return knex.schema
    .createTable('participant', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('event_registration_id', 255).notNullable();
      table.string('first_name', 255).notNullable();
      table.string('last_name', 255).notNullable();
      table.string('mobile_number', 255).notNullable();
      table.string('email', 255).notNullable();
      table.string('address_line', 255).notNullable();
      table.string('city', 255).notNullable();
      table.string('zipcode', 255).notNullable();
      table.string('province', 255).notNullable();
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('participant')
};
