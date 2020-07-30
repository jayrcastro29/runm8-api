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
  return db.createTable('person', {
    id:{
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    user_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'person_user_id_fk',
        table: 'user',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    first_name: {
      type: 'string',
      notNull: true,
    },
    last_name: {
      type: 'string',
      notNull: true
    },
    birthdate: {
      type: 'string'
    },
    avatar_url: {
      type: 'string',
      length: 4000
    },
    gender: {
      type: 'string',
      notNull: true
    },
    created_at:{
      type: 'string',
      length: 255,
      defaultValue: new Date().toISOString()
    },
    updated_at:{
      type: 'string',
      length: 255,
      defaultValue: new Date().toISOString()
    }
  });
};

exports.down = function(db) {
  return db.dropTable('person');
};

exports._meta = {
  "version": 1
};
