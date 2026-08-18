const fs = require('fs');
const path = require('path');

function timestamp() {
  return new Date().toISOString();
}

function info(...args) {
  console.log('[INFO]', timestamp(), ...args);
}

function warn(...args) {
  console.warn('[WARN]', timestamp(), ...args);
}

function error(...args) {
  console.error('[ERROR]', timestamp(), ...args);
}

module.exports = { info, warn, error };
