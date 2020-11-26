
exports.up = function(knex) {
  return knex.schema.table('event_registration', function (table) {
    table.datetime('registered_at');
  })
};

exports.down = function(knex) {
  return knex.schema.table('event_registration', function (table) {
    table.dropColumn('registered_at');
  })
};
