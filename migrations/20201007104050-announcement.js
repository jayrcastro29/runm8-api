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
  return db.createTable('announcement', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    subject: {
      unique: true,
      type: 'string',
      length: 50
    },
    image_url: {
      type: 'string',
      length: 4000
    },
    active: {
      type: 'boolean',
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
  return db.dropTable('announcement')
};

exports._meta = {
  "version": 1
};
