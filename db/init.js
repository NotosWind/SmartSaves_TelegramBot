const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

// Always resolve DB path relative to this file's directory, regardless of cwd
const DB_PATH = path.join(__dirname, 'smartsaves.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
    // better-sqlite3 exec() supports multiple statements including triggers
    db.exec(schema);
  }
  return db;
}

module.exports = { getDb };
