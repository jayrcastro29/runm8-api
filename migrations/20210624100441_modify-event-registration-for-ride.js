
exports.up = function(knex) {
  return knex.schema.table('event_registration', function (table) {
    // table.string('event_category_id').alter()
    // table.renameColumn('event_category_id', 'run_category_id');
    // table.string('ride_category_id')
  })
};

exports.down = function(knex) {
  return knex.schema.table('event_registration', function (table) {
    table.string('run_category_id').notNullable().alter()
    table.renameColumn('run_category_id', 'event_category_id');
    table.dropColumn('ride_category_id')
  })
};
