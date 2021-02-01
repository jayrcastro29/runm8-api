
exports.up = function(knex) {
  return knex.schema.table('user_badge', function (table) {
    table.string('race_id', 500)
  }).then( function () {
    return knex.raw(`
      UPDATE user_badge ur
        LEFT JOIN event_registration er ON er.user_id = ur.user_id AND ur.reference_id = er.event_id
        LEFT JOIN race r ON er.id = r.event_registration_id
      SET ur.race_id = r.id
    `)
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('user_badge', function (table) {
    table.dropColumn('race_id')
  })
};
