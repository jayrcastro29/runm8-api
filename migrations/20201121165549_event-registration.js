
exports.up = function(knex) {
  return knex.schema
    .createTable('event_registration', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('user_id', 255).notNullable();
      table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('event_id', 255).notNullable();
      table.foreign('event_id').references('id').inTable('event').onDelete('CASCADE').onUpdate('RESTRICT')
      table.boolean('is_registered').notNullable().defaultTo(0);
      table.string('registration_number').notNullable().unique()
      table.string('event_category_id').notNullable()
      table.string('event_package_id').notNullable()
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('event_registration')
};
