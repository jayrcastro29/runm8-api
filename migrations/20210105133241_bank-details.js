
exports.up = function(knex) {
  return knex.schema
    .createTable('bank_detail', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('bank_type_id').references('id').inTable('bank_type').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('bank_name').notNullable();
      table.string('account_name').notNullable();
      table.string('account_number').notNullable();
      table.boolean('active').notNullable().defaultTo(0);
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('bank_detail')
};
