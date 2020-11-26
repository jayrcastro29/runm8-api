
exports.up = function(knex) {
  return knex.schema.table('participant', function (table) {
    table.foreign('event_registration_id').references('id').inTable('event_registration').onDelete('CASCADE').onUpdate('RESTRICT')
  })
};

exports.down = function(knex) {
  return knex.schema.table('participant', function (table) {
    table.dropForeign('event_registration_id', 'participant_event_registration_id_foreign')
  })
};
