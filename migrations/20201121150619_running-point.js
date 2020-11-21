
exports.up = function(knex) {
  return knex.schema
    .createTable('running_point', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('user_id', 255).notNullable();
      table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.decimal('last_distance', 9, 2).notNullable();
      table.decimal('distance_threshold', 9, 2).notNullable();
      table.integer('point')
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('running_point')
};
