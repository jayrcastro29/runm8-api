
exports.up = function(knex) {
  return knex.schema
    .createTable('image', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('primary_ref_id').notNullable();
      table.string('secondary_ref_id')
      table.string('type').notNullable();
      table.string('src', 4000).notNullable();
      table.integer('position').notNullable().defaultTo(9999);
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('image')
};
