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
  return db.createTable('item_reward', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    name: {
      unique: true,
      type: 'string',
      length: 100
    },
    type: {
      type: 'string',
      unique: true
    },
    cost: {
      type: 'decimal',
      precision: '9',
      scale: '2',
      notNull: true
    },
    amount: {
      type: 'decimal',
      precision: '9',
      scale: '2',
      notNull: true
    },
    created_at:{
      type: 'datetime'
    },
    updated_at:{
      type: 'datetime'
    }
  })
};

exports.down = function(db) {
  return db.dropTable('item_reward');
};

exports._meta = {
  "version": 1
};
