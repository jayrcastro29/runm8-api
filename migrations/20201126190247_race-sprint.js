
exports.up = function(knex) {
  return knex.schema
    .createTable('race_sprint', function (table) {
      table.string('sprint_id').references('id').inTable('sprint').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('race_id').references('id').inTable('race').onDelete('CASCADE').onUpdate('RESTRICT')
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('race_sprint')
};
