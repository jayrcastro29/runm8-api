
exports.up = function(knex) {
  return knex.schema
    .createTable('announcement', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('subject', 50).notNullable();
      table.string('image_url', 4000).notNullable();
      table.boolean('active')
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('announcement')
};
