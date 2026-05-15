const { readJSON, writeJSON } = require('../db');
const { v4: uuidv4 } = require('uuid');

function log(type, userId, details, req) {
  const logs = readJSON('logs.json');
  const entry = {
    id: uuidv4(),
    type,
    userId: userId || 'anonymous',
    details,
    ip: req ? (req.headers['x-forwarded-for'] || req.connection.remoteAddress) : 'system',
    timestamp: new Date().toISOString()
  };
  logs.unshift(entry);
  if (logs.length > 1000) logs.splice(1000);
  writeJSON('logs.json', logs);
}

module.exports = { log };
