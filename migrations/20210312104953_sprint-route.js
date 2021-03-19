
exports.up = function(knex) {
  return knex.schema
    .createTable('sprint_route', function (table) {
      table.string('sprint_id').notNullable().references('id').inTable('sprint').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('route_url', 4000).notNullable();
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('sprint_route')
};
