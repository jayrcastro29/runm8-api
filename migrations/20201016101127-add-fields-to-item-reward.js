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
  return Promise.all([
    db.addColumn('item_reward', 'quantity', { type: 'int' }),
    db.addColumn('item_reward', 'available_quantity', { type: 'int' }),
    db.addColumn('item_reward', 'image_url', { type: 'string', length: 4000 }),
    db.changeColumn('item_reward', 'type', { type: 'string' })
  ])
};

exports.down = function(db) {
  return Promise.all([
    db.removeColumn('item_reward', 'quantity'),
    db.removeColumn('item_reward', 'available_quantity'),
    db.removeColumn('item_reward', 'image_url'),
    db.changeColumn('item_reward', 'type', { type: 'string', unique: true })
  ])
};

exports._meta = {
  "version": 1
};
