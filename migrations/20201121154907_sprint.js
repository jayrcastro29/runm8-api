
exports.up = function(knex) {
  return knex.schema
    .createTable('sprint', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('user_id', 255).notNullable();
      table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.decimal('distance', 9, 2).notNullable();
      table.decimal('pacing', 9, 2).notNullable();
      table.integer('duration').notNullable();
      table.datetime('started_at')
      table.datetime('ended_at')
      table.string('start_location')
      table.string('end_location')
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('sprint')
};
