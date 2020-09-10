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
  return db.createTable('participant', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    event_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'participant_event_id_fk',
        table: 'event',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    user_id: {
      type: 'string',
      notNull: true
    },
    first_name: {
      type: 'string',
      notNull: true,
    },
    last_name: {
      type: 'string',
      notNull: true
    },
    mobile_number: {
      type: 'string'
    },
    email: {
      type: 'string'
    },
    address_line: {
      type: 'string',
      length: 100
    },
    city: {
      type: 'string',
      notNull: true,
      length: 35
    },
    zipcode: {
      type: 'string',
      notNull: true,
      length: 6
    },
    province: {
      type: 'string',
      notNull: true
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
  return db.dropTable('participant')
};

exports._meta = {
  "version": 1
};
