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
  return db.createTable('event_category', {
    id: {
      type: 'string',
      primaryKey:true,
      notNull: true
    },
    event_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'event_category_event_id_fk',
        table: 'event',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    distance: {
      type: 'string'
    },
    badge_url: {
      type: 'string',
      length: 4000
    },
    created_at:{
      type: 'string',
      length: 30
    },
    updated_at:{
      type: 'string',
      length: 30
    }
  });
};

exports.down = function(db) {
  return db.dropTable('event_category')
};

exports._meta = {
  "version": 1
};
