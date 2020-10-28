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
  return db.createTable('payment_detail', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    event_registration_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'payment_detail_event_registration_id_fk',
        table: 'event_registration',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    registration_fee: {
      type: 'decimal',
      precision: '9',
      scale: '2',
      notNull: true
    },
    discount: {
      type: 'decimal',
      precision: '9',
      scale: '2',
      notNull: true
    },
    total_fee: {
      type: 'decimal',
      precision: '9',
      scale: '2',
      notNull: true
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
  return db.dropTable('payment_detail')
};

exports._meta = {
  "version": 1
};
