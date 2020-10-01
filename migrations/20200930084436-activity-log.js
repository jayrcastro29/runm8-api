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
  return db.createTable('activity_log', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    user_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'race_user_id_fk',
        table: 'user',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    reference_id: {
      type: 'string',
      notNull: true
    },
    description: {
      type: 'string',
      length: 100
    },
    log_type: {
      type: 'string',
      notNull: true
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
  return db.dropTable('activity_log')
};

exports._meta = {
  "version": 1
};
