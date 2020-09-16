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
    start_date: {
      type: 'datetime'
    },
    end_date: {
      type: 'datetime'
    },
    reg_start_date: {
      type: 'datetime'
    },
    reg_end_date: {
      type: 'datetime'
    },
    active: {
      type: "int"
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
  return db.dropTable('event');
};

exports._meta = {
  "version": 1
};
