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
  return db.addColumn('payment_detail', 'event_registration_id',
    {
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
    }
  );
};

exports.down = function(db) {
  return db.removeColumn('payment_detail', 'event_registration_id');
};

exports._meta = {
  "version": 1
};
