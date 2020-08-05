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
  return db.createTable('sprint', {
    id:{
      type: 'string' ,
      primaryKey:true,
      notNull: true
    },
    user_id: {
      type: 'string',
      notNull: true,
      foreignKey: {
        name: 'sprint_user_id_fk',
        table: 'user',
        rules: {
          onDelete: 'CASCADE',
          onUpdate: 'RESTRICT'
        },
        mapping: 'id'
      }
    },
    distance: {
      type: 'decimal',
      notNull: true
    },
    pacing: {
      type: 'decimal',
      notNull: true
    },
    duration: {
      type: 'int',
      notNull: true
    },
    saving_type: {
      type: 'string',
      defaultValue: 'public'
    },
    started_at: {
      type: 'string',
    },
    ended_at: {
      type: 'string',
    },
    start_location: {
      type: 'string',
    },
    end_location: {
      type: 'string',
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
  return db.dropTable('sprint');
};

exports._meta = {
  "version": 1
};
