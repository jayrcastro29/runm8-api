
exports.up = function(knex) {
  return knex.schema
    .createTable('sprint_stats', function (table) {
      table.string('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.integer('total_runs').notNullable();
      table.decimal('total_distance', 9, 2).notNullable();
      table.integer('total_duration', 9, 2).notNullable();
      table.decimal('average_pacing', 9, 2).notNullable()
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('sprint_stats')
};
