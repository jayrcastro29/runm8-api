
exports.up = function(knex) {
  return knex.schema.table('event_category', function (table) {
    table.string('badge_url', 255).alter();
    table.renameColumn('badge_url', 'description');
  })
};

exports.down = function(knex) {
  return knex.schema.table('event_category', function (table) {
    table.string('description', 4000).alter();
    table.renameColumn('description', 'badge_url');
  })
};
