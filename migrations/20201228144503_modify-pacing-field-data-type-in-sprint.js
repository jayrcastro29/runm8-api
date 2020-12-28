
exports.up = function(knex) {
  return knex.schema.table('sprint', function (table) {
    table.time('pacing').alter();
  })
};

exports.down = function(knex) {
  return knex.schema.table('sprint', function (table) {
    table.decimal('pacing', 9, 2).notNullable().alter();
  })
};
