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
  return db.createTable('cfg_season', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    season_days: {
      type: 'int'
    },
    off_season_duration: {
      type: 'int'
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
  return db.dropTable('cfg_season')
};

exports._meta = {
  "version": 1
};
