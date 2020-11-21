
exports.up = function(knex) {
  return knex.schema
    .createTable('payment_detail', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('event_registration_id', 255).notNullable();
      table.foreign('event_registration_id').references('id').inTable('event_registration').onDelete('CASCADE').onUpdate('RESTRICT')
      table.decimal('registration_fee', 9, 2).notNullable();
      table.decimal('discount', 9, 2).notNullable();
      table.decimal('total_fee', 9, 2).notNullable();
      table.string('voucher_id');
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('payment_detail')
};
