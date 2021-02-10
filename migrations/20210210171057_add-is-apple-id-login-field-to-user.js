
exports.up = function(knex) {
  return knex.schema.table('user', function (table) {
    table.boolean('is_apple_id_login').notNullable().defaultTo(0);
  })
};
 
exports.down = function(knex) {
  return knex.schema.table('user', function (table) {
    table.dropColumn('is_apple_id_login')
  })
};

