const { getDb } = require('../../db/init');

function upsertUser(from) {
  const db = getDb();
  db.prepare(`
    INSERT INTO users (telegram_user_id, username, first_name)
    VALUES (?, ?, ?)
    ON CONFLICT(telegram_user_id) DO UPDATE SET
      username=excluded.username,
      first_name=excluded.first_name
  `).run(String(from.id), from.username || null, from.first_name || null);
}

module.exports = upsertUser;
