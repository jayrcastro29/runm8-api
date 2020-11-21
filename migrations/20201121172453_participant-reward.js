
exports.up = function(knex) {
  return knex.schema
    .createTable('participant_reward', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('participant_id', 255).notNullable();
      table.foreign('participant_id').references('id').inTable('participant').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('reward_id', 255).notNullable();
      table.string('attributes', 255)
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('participant_reward')
};
