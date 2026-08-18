const db = require('./db');
const logger = require('../utils/logger');

function migrate() {
  return new Promise((resolve, reject) => {
    try {
      // db.js already ensures base tables exist via CREATE TABLE IF NOT EXISTS
      // We can run simple integrity checks or PRAGMA here if needed.
      db.serialize(() => {
        db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='Products'", (err, row) => {
          if (err) {
            logger.error('migrate: check tables error', err);
            return reject(err);
          }
          logger.info('migrate: migration check complete');
          resolve();
        });
      });
    } catch (e) {
      logger.error('migrate error', e);
      reject(e);
    }
  });
}

module.exports = { migrate };
