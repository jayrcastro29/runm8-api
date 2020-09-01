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
  return db.createTable('reward_attribute', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    event_reward_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'reward_attribute_event_reward_id_fk',
        table: 'event_reward',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    name: {
      type: 'string'
    },
    options: {
      type: 'string',
      length: 100
    },
    created_at:{
      type: 'string',
      length: 30
    },
    updated_at:{
      type: 'string',
      length: 30
    }
  });
};

exports.down = function(db) {
  return db.dropTable('reward_attribute')
};

exports._meta = {
  "version": 1
};
