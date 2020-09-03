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
  return db.createTable('image', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    primary_ref_id: {
      type: 'string',
      notNull: true
    },
    secondary_ref_id: {
      type: 'string'
    },
    type: {
      type: 'string'
    },
    src: {
      type: 'string',
      length: 4000
    },
    position: {
      type: 'int'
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
  return db.dropTable('image');
};

exports._meta = {
  "version": 1
};
