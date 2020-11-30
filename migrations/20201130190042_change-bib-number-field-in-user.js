
exports.up = function(knex) {
  return knex.schema.table('user', function (table) {
    table.string('bib_number', 255).alter();
  }).then(() => {
    return knex.schema.table('user', function(table) {
      table.specificType('user_sequence', 'serial').notNullable();
    })
  })
};

exports.down = function(knex) {
  return knex.schema.table('user', function (table) {
    table.dropColumn('user_sequence');
  }).then(() => {
    return knex.schema.table('user', function(table) {
      table.specificType('bib_number', 'serial').notNullable().alter();
    })
  })
};
