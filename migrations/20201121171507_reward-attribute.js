
exports.up = function(knex) {
  return knex.schema
    .createTable('reward_attribute', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('event_reward_id', 255).notNullable();
      table.foreign('event_reward_id').references('id').inTable('event_reward').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('name').notNullable();
      table.string('options').notNullable();
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('reward_attribute')
};
