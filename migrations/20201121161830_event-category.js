
exports.up = function(knex) {
  return knex.schema
    .createTable('event_category', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('event_id', 255).notNullable();
      table.foreign('event_id').references('id').inTable('event').onDelete('CASCADE').onUpdate('RESTRICT')
      table.decimal('distance', 9, 2).notNullable();
      table.string('badge_url', 4000).notNullable();
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('event_category')
};
