
exports.up = function(knex) {
  return knex.schema
    .createTable('user_relation', function (table) {
      table.string('follower_id', 255).notNullable();
      table.foreign('follower_id').references('id').inTable('user').onDelete('CASCADE').onUpdate('RESTRICT')
      table.string('user_id').notNullable();
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('user_relation')
};
