
exports.up = function(knex) {
  return knex.schema
    .createTable('user', function (table) {
      table.string('id', 255).primary().notNullable();
      table.string('email', 255).unique().notNullable();
      table.string('password', 255);
      table.specificType('bib_number', 'serial').notNullable();
      table.string('role', 50).notNullable().defaultTo('user');
      table.boolean('active').notNullable().defaultTo(0);
      table.boolean('is_fb_login').notNullable().defaultTo(0);
      table.datetime('last_login_date');
      table.datetime('last_password_change_date');
      table.datetime('created_at');
      table.datetime('updated_at');
    })
};

exports.down = function(knex) {
  return knex.schema
    .dropTable('user')
};
