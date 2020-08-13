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
  return db.createTable('event_registration', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    user_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'event_registration_user_id_fk',
        table: 'user',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    event_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'event_registration_event_id_fk',
        table: 'event',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    is_joined: {
      type: 'boolean'
    },
    registration_number: {
      type: 'string',
      notNUll: true,
      unique: true
    },
    selected_category: {
      type: 'string'
    },
    total_distance: {
      type: 'decimal'
    },
    total_duration: {
      type: 'int'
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
  return db.dropTable('event_registration');
};

exports._meta = {
  "version": 1
};
