
exports.up = function(knex) {
  return knex.schema.table('sprint_stats', function (table) {
    table.time('ride_pacing').alter();
  })
};

exports.down = function(knex) {
  return knex.schema.table('sprint_stats', function (table) {
  })
};
