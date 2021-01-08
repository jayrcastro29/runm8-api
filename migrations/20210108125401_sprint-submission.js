
exports.up = function(knex) {
  return knex.schema
    .createTable('sprint_submission', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('user_id', 255).notNullable();
      table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.decimal('distance', 9, 2).notNullable();
      table.time('pacing');
      table.integer('duration').notNullable();
      table.string('image_url', 4000)
      table.string('status')
      table.datetime('date')
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('sprint_submission')
};
