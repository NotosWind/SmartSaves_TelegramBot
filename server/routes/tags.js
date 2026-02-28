const express = require('express');
const router = express.Router();
const getDb = require('../db/connection');

// GET /api/tags
router.get('/', (req, res) => {
  const db = getDb();
  try {
    const rows = db.prepare(`
      SELECT t.value as tag, COUNT(*) as count
      FROM items, json_each(items.tags) t
      WHERE items.telegram_user_id = ?
      GROUP BY t.value
      ORDER BY count DESC
    `).all(req.userId);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
