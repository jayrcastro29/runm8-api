
exports.up = function(knex) {
  return knex.schema
    .createTable('event_reward', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('event_id', 255).notNullable();
      table.foreign('event_id').references('id').inTable('event').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('event_package_id', 255).notNullable();
      table.foreign('event_package_id').references('id').inTable('event_package').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('name').notNullable();
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('event_reward')
};
