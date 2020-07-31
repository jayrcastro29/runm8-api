'use strict';

let dbm;
let type;
let seed;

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
  return db.createTable('verification_code', {
    id:{
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    user_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'verification_code_user_id_fk',
        table: 'user',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    code: {
      type: 'int',
      notNull: true
    },
    expiration: {
      type: 'string',
      length: 30
    },
    code_type: {
      type: 'string',
      notNull: true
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
  return db.dropTable('verification_code');
};

exports._meta = {
  "version": 1
};
