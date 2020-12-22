
exports.up = function(knex) {
  return knex.schema.table('client_info', function (table) {
    table.renameColumn('version', 'android_version')
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('client_info', function (table) {
    table.renameColumn('android_version', 'version')
  })
};
