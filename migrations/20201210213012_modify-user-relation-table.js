
exports.up = function(knex) {
  return knex.schema.table('user_relation', function (table) {
    table.renameColumn('follower_id', 'related_id')
    table.renameColumn('user_id', 'relating_id')
    table.string('type')
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('user_relation', function (table) {
    table.renameColumn('related_id', 'follower_id')
    table.renameColumn('relating_id', 'user_id')
    table.dropColumn('type')
  })
};
