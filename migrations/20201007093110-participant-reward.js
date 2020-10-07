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
  return db.createTable('participant_reward', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    participant_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'participant_reward_participant_id_fk',
        table: 'participant',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    reward_id: {
      notNull: true,
      type: 'string'
    },
    attributes: {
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
  return db.dropTable('participant_reward')
};

exports._meta = {
  "version": 1
};
