
exports.up = function(knex) {
  return knex.schema
    .createTable('user_badge', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('user_id', 255).notNullable();
      table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('reference_id').notNullable();
      table.string('name')
      table.string('image_url', 4000).notNullable();
      table.string('badge_type').notNullable();
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('user_badge')
};
