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
  return db.createTable('voucher', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    user_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'voucher_user_id_fk',
        table: 'user',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    item_reward_id: {
      type: 'string',
      notNull: true
    },
    name: {
      type: 'string',
      length: 50
    },
    quantity: {
      type: 'int'
    },
    discount: {
      type: 'int'
    },
    image_url: {
      type: 'string',
      length: 4000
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
  return db.dropTable('voucher');
};

exports._meta = {
  "version": 1
};
