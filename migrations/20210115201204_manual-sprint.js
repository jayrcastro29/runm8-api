
exports.up = function(knex) {
  return knex.schema
    .createTable('manual_sprint', function (table) {
      table.string('sprint_id').references('id').inTable('sprint').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('sprint_submission_id').references('id').inTable('sprint_submission').onDelete('CASCADE').onUpdate('RESTRICT')
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('manual_sprint')
};
