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
  return db.createTable('event', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    title: {
      type: 'string',
      length: 50,
      unique: true
    },
    description: {
      type: 'string',
      length: 500
    },
    registration_fee: {
      type: 'decimal'
    },
    start_date: {
      type: 'string',
      length: 30
    },
    end_date: {
      type: 'string',
      length: 30
    },
    reg_start_date: {
      type: 'string',
      length: 30
    },
    reg_end_date: {
      type: 'string',
      length: 30
    },
    active: {
      type: "int"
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
  return db.dropTable('event');
};

exports._meta = {
  "version": 1
};
