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
  return db.createTable('season', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    name: {
      type: 'string'
    },
    start_date:{
      type: 'datetime'
    },
    end_date:{
      type: 'datetime'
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
  return db.dropTable('season')
};

exports._meta = {
  "version": 1
};
