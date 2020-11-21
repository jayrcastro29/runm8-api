
exports.up = function(knex) {
  return knex.schema
    .createTable('race', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('event_registration_id', 255).notNullable();
      table.foreign('event_registration_id').references('id').inTable('event_registration').onDelete('CASCADE').onUpdate('RESTRICT')
      table.decimal('total_distance', 9, 2).notNullable();
      table.decimal('pacing', 9, 2).notNullable();
      table.integer('total_duration').notNullable();
      table.boolean('is_completed').notNullable().defaultTo(0);
      table.datetime('completed_at');
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('race')
};
