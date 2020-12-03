
exports.up = function(knex) {
  return knex.schema.table('image', function (table) {
    table.dropColumn('primary_ref_id');
    table.dropColumn('secondary_ref_id');
    table.dropColumn('position');
  })
};

exports.down = function(knex) {
  return knex.schema.table('image', function (table) {
    table.string('primary_ref_id').notNullable();
    table.integer('position').notNullable().defaultTo(9999);
    table.string('secondary_ref_id')
  })
};
