
exports.up = function(knex) {
  return knex.schema
  .createTable('image_relation', function (table) {
    table.string('image_id').references('id').inTable('image').onDelete('CASCADE').onUpdate('RESTRICT')
    table.string('primary_ref_id').notNullable();
    table.string('secondary_ref_id')
    table.integer('position').notNullable().defaultTo(9999);
  })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('image_relation')
};
