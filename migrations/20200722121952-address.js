'use strict';

let dbm;
let type;
let seed

exports.setup = function(options, seedLink) {
  dbm = options.dbmigrate;
  type = dbm.dataType;
  seed = seedLink;
};

exports.up = function(db) {
  return db.createTable('address', {
    id:{
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    user_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'address_user_id_fk',
        table: 'user',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    address_line:{
      type: 'string',
      length: 100
    },
    city:{
      type: 'string',
      notNull: true,
      length: 35
    },
    province:{
      type: 'string',
      notNull: true
    },
    zipcode:{
      type: 'string',
      notNull: true,
      length: 6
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
  return db.dropTable('address');
};

exports._meta = {
  "version": 1
};
