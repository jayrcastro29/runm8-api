
exports.up = function(knex) {
  return knex.schema
    .createTable('user_point', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('user_id', 255).notNullable();
      table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.integer('total_accumulated_points')
      table.integer('remaining_points')
      table.integer('used_points')
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('user_point')
};
