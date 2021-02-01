
exports.up = function(knex) {
  return knex.schema.table('race', function (table) {
    table.decimal('goal', 9, 2).notNullable();
  }).then( function () {
    return knex.raw(`
      UPDATE race r
        LEFT JOIN event_registration er ON er.id = r.event_registration_id
        LEFT JOIN event_category ec ON ec.id = er.event_category_id
      SET r.goal = ec.distance;
    `)
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('race', function (table) {
    table.dropColumn('goal')
  })
};
