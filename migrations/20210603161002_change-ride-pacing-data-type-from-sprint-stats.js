
exports.up = function(knex) {
  return knex.schema.table('sprint_stats', function (table) {
    table.time('ride_pacing').alter();
  })
};

exports.down = function(knex) {
  return knex.schema.table('sprint_stats', function (table) {
    table.decimal('ride_pacing', 9, 2).notNullable().alter();
  })
};
