
exports.up = function(knex) {
  return knex.schema.table('running_point', function (table) {
    table.dropColumn('distance_threshold');
    table.dropColumn('point');
  })
};

exports.down = function(knex) {
  return knex.schema.table('running_point', function (table) {
    table.decimal('distance_threshold', 9, 2).notNullable();
    table.integer('point')
  })
};
