
exports.up = function(knex) {
  return knex.schema
    .createTable('payment_proof', function (table) {
      table.string('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('event_registration_id').references('id').inTable('event_registration')
        .onDelete('CASCADE').onUpdate('RESTRICT')
      table.integer('is_rejected').notNullable().defaultTo(0);
      table.string('image_url').notNullable();
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('payment_proof')
};
