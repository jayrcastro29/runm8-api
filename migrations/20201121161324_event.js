
exports.up = function(knex) {
  return knex.schema
    .createTable('event', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('title', 50).notNullable();
      table.string('description', 1000).notNullable();
      table.datetime('start_date').notNullable();
      table.datetime('end_date').notNullable();
      table.datetime('reg_start_date').notNullable();
      table.datetime('reg_end_date').notNullable();
      table.boolean('active').notNullable().defaultTo(0);
      table.boolean('has_free_package').notNullable().defaultTo(0);
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('event')
};
