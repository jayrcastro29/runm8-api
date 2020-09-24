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
  return db.createTable('user_relation', {
    user_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'user_relation_user_id_fk',
        table: 'user',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    following_user_id: {
      notNull: true,
      type: 'string'
    },
    created_at:{
      type: 'datetime'
    },
    updated_at:{
      type: 'datetime'
    }
  });
};

exports.down = function(db) {
  return db.dropTable('user_relation')
};

exports._meta = {
  "version": 1
};
