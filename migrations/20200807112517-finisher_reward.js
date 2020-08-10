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
  return db.createTable('finisher_reward', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    event_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'finisher_reward_event_id_fk',
        table: 'event',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    type: {
      type: 'string'
    },
    options: {
      type: 'string'
    },
    fee: {
      type: 'decimal'
    },
    photo_url: {
      type: 'string',
      length: 4000
    },
    created_at:{
      type: 'string',
      length: 30,
      defaultValue: new Date().toISOString()
    },
    updated_at:{
      type: 'string',
      length: 30,
      defaultValue: new Date().toISOString()
    }
  });
};

exports.down = function(db) {
  return db.dropTable('finisher_reward');
};

exports._meta = {
  "version": 1
};
