
exports.up = function(knex) {
  return knex.schema
    .createTable('voucher', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('user_id', 255).notNullable();
      table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('item_reward_id', 255).notNullable();
      table.string('name', 100).notNullable();
      table.integer('quantity').notNullable();
      table.integer('discount').notNullable();
      table.string('image_url', 4000).notNullable();
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('voucher')
};
