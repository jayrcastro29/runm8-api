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
  return db.createTable('user', {
    id:{
      type: 'int',
      primaryKey:true,
      notNull: true,
      autoIncrement: true
    },
    email: {
      type:'string',
      notNull: true,
      unique: true
    },
    password: {
      type:'string',
      notNull: true,
      length: 255
    },
    // username: {
    //   type:'string',
    //   notNull: true,
    //   unique: true
    // },
    last_login_date: {
      type:'string',
      length: 255
    },
    last_password_change_date: {
      type:'string',
      length: 255
    },
    created_at:{
      type:'string',
      length: 255,
      defaultValue: new Date().toISOString()
    },
    updated_at:{
      type:'string',
      length: 255,
      defaultValue: new Date().toISOString()
    }
  });
};

exports.down = function(db) {
  return db.dropTable('user');
};

exports._meta = {
  "version": 1
};
