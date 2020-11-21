
exports.up = function(knex) {
  return knex.schema
    .createTable('item_reward', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('name', 100).notNullable();
      table.string('type', 100).notNullable();
      table.integer('cost').notNullable().defaultTo(0);
      table.decimal('amount', 9, 2).notNullable().defaultTo(0);
      table.integer('quantity').notNullable().defaultTo(0);
      table.integer('available_quantity').notNullable().defaultTo(0);
      table.string('image_url', 4000).notNullable();
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('item_reward')
};
