
exports.up = function(knex) {
  return knex.schema.table('event', function (table) {
    table.datetime('sub_end_date')
  }).then(function() {
    return knex('event').update({
      sub_end_date: knex.raw('DATE_ADD(end_date, INTERVAL 3 DAY)')
    })
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('event', function (table) {
    table.dropColumn('sub_end_date')
  })
};
