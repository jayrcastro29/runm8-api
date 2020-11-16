'use strict';

var dbm;
var type;
var seed;

/**
  * We receive the dbmigrate dependency from dbmigrate initially.
  * This enables us to not have to rely on NODE_PATH.
  */
exports.setup = function(options, seedLink) {
  dbm = options.dbmigrate;
  type = dbm.dataType;
  seed = seedLink;
};

exports.up = function(db) {
  return db.createTable('social_login', {
    user_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'social_login_user_id_fk',
        table: 'event_registration',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    provider_key: {
      type: 'string',
      notNull: true
    },
    provider_type: {
      type: 'string',
      notNull: true
    }
  })
};

exports.down = function(db) {
  return db.dropTable('social_login')
};

exports._meta = {
  "version": 1
};
