'use strict';

let dbm;
let type;
let seed;

exports.setup = function(options, seedLink) {
  dbm = options.dbmigrate;
  type = dbm.dataType;
  seed = seedLink;
};

exports.up = function(db) {
  return db.createTable('user', {
    id:{
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    email: {
      type: 'string',
      notNull: true,
      unique: true
    },
    password: {
      type: 'string',
      notNull: true
    },
    bib_number: {
      type: 'int',
      notNull: true,
      unique: true,
      autoIncrement: true
    },
    roles:{
      type: 'string',
      notNull: true,
      defaultValue: 'user'
    },
    active: {
      type: 'int',
      notNull: true,
      defaultValue: 0
    },
    last_login_date: {
      type:'string',
      length: 30
    },
    last_password_change_date: {
      type: 'string',
      length: 30,
      defaultValue: new Date().toISOString()
    },
    created_at:{
      type: 'string',
      length: 30,
      defaultValue: new Date().toISOString()
    },
    updated_at:{
      type: 'string',
      length: 30,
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
