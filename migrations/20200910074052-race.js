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
  return db.createTable('race', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    event_registration_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'race_event_registration_id_fk',
        table: 'event_registration',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    total_distance: {
      type: 'decimal',
      precision: '9',
      scale: '2',
      notNull: true
    },
    pacing: {
      type: 'decimal',
      precision: '9',
      scale: '2',
      notNull: true
    },
    total_duration: {
      type: 'int',
      notNull: true
    },
    is_completed: {
      type: 'boolean'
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
  return db.dropTable('race')
};

exports._meta = {
  "version": 1
};
