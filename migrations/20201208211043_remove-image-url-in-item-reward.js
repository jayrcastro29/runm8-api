
exports.up = function(knex) {
  return knex.schema.table('item_reward', function (table) {
    table.dropColumn('image_url');
  })
};

exports.down = function(knex) {
  return knex.schema.table('item_reward', function (table) {
    table.string('image_url', 4000).notNullable();
  })
};
