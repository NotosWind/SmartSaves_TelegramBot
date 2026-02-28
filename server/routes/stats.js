const express = require('express');
const router = express.Router();
const getDb = require('../db/connection');

// GET /api/stats
router.get('/', (req, res) => {
  const db = getDb();
  try {
    const byType = db.prepare(`
      SELECT type, COUNT(*) as count
      FROM items
      WHERE telegram_user_id = ?
      GROUP BY type
    `).all(req.userId);

    const byCategory = db.prepare(`
      SELECT category, COUNT(*) as count
      FROM items
      WHERE telegram_user_id = ?
      GROUP BY category
      ORDER BY count DESC
    `).all(req.userId);

    const total = db.prepare(`
      SELECT COUNT(*) as count FROM items WHERE telegram_user_id = ?
    `).get(req.userId);

    const typeMap = {};
    for (const row of byType) typeMap[row.type] = row.count;

    const categoryMap = {};
    for (const row of byCategory) categoryMap[row.category] = row.count;

    res.json({ byType: typeMap, byCategory: categoryMap, total: total.count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
