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
  return db.renameColumn('event', 'is_free', 'has_free_package');
};

exports.down = function(db) {
  return db.renameColumn('event', 'has_free_package', 'is_free');
};

exports._meta = {
  "version": 1
};
