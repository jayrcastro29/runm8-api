
exports.up = function(knex) {
  return knex.schema.table('person', function (table) {
    table.dropColumn('avatar_key');
  })
};

exports.down = function(knex) {
  return knex.schema.table('person', function (table) {
    table.datetime('avatar_key');
  })
};
