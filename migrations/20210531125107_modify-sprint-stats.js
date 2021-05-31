
exports.up = function(knex) {
  return knex.schema.table('sprint_stats', function (table) {
    table.renameColumn('total_distance', 'run_distance');
    table.renameColumn('total_duration', 'run_duration');
    table.renameColumn('average_pacing', 'run_pacing');
    table.integer('total_rides').notNullable();
    table.decimal('ride_distance', 9, 2).notNullable();
    table.integer('ride_duration', 9, 2).notNullable();
    table.decimal('ride_pacing', 9, 2)
  })
};

exports.down = function(knex) {
  return knex.schema.table('sprint_stats', function (table) {
    table.renameColumn('run_distance', 'total_distance');
    table.renameColumn('run_duration', 'total_duration');
    table.renameColumn('run_pacing', 'average_pacing');
    table.dropColumn('total_rides');
    table.dropColumn('ride_distance');
    table.dropColumn('ride_duration');
    table.dropColumn('ride_pacing');
  })
};
