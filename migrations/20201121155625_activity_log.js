
exports.up = function(knex) {
  return knex.schema
    .createTable('activity_log', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('user_id', 255).notNullable();
      table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('reference_id').notNullable();
      table.string('description').notNullable();
      table.string('log_type').notNullable();
      table.boolean('is_public').notNullable();
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('activity_log')
};
