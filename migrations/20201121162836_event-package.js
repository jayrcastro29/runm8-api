
exports.up = function(knex) {
  return knex.schema
    .createTable('event_package', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('event_id', 255).notNullable();
      table.foreign('event_id').references('id').inTable('event').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('name').notNullable();
      table.decimal('package_fee', 9, 2).notNullable();
      table.integer('position').notNullable().defaultTo(9999);
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('event_package')
};
