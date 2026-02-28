const express = require('express');
const router = express.Router();
const getDb = require('../db/connection');

// GET /api/items
router.get('/', (req, res) => {
  const db = getDb();
  const { type, tag, category, q, limit = 20, offset = 0 } = req.query;
  const userId = req.userId;

  try {
    if (q) {
      // Full-text search via FTS5
      const rows = db.prepare(`
        SELECT items.* FROM items
        JOIN items_fts ON items.id = items_fts.rowid
        WHERE items_fts MATCH ?
          AND items.telegram_user_id = ?
        ORDER BY items_fts.rank
        LIMIT ? OFFSET ?
      `).all(`${q}*`, userId, Number(limit), Number(offset));

      const total = db.prepare(`
        SELECT COUNT(*) as count FROM items
        JOIN items_fts ON items.id = items_fts.rowid
        WHERE items_fts MATCH ? AND items.telegram_user_id = ?
      `).get(`${q}*`, userId);

      return res.json({ data: rows.map(parseItem), total: total.count, limit: Number(limit), offset: Number(offset) });
    }

    let where = ['telegram_user_id = ?'];
    let params = [userId];

    if (type) {
      where.push('type = ?');
      params.push(type);
    }

    if (category) {
      where.push('category = ?');
      params.push(category);
    }

    if (tag) {
      where.push(`EXISTS (SELECT 1 FROM json_each(tags) WHERE value = ?)`);
      params.push(tag);
    }

    const whereClause = where.join(' AND ');

    const rows = db.prepare(`
      SELECT * FROM items
      WHERE ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, Number(limit), Number(offset));

    const total = db.prepare(`
      SELECT COUNT(*) as count FROM items WHERE ${whereClause}
    `).get(...params);

    res.json({ data: rows.map(parseItem), total: total.count, limit: Number(limit), offset: Number(offset) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/items/:id
router.get('/:id', (req, res) => {
  const db = getDb();
  const item = db.prepare('SELECT * FROM items WHERE id = ? AND telegram_user_id = ?')
    .get(req.params.id, req.userId);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(parseItem(item));
});

// POST /api/items
router.post('/', (req, res) => {
  const db = getDb();
  const { telegram_user_id, type, content, caption, tags = [], category, metadata = {} } = req.body;

  // Bot calls use internal secret and provide telegram_user_id directly
  const ownerUserId = telegram_user_id || req.userId;

  try {
    const result = db.prepare(`
      INSERT INTO items (telegram_user_id, type, content, caption, tags, category, metadata)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      ownerUserId,
      type,
      content,
      caption || null,
      JSON.stringify(tags),
      category || 'Uncategorized',
      JSON.stringify(metadata)
    );

    const item = db.prepare('SELECT * FROM items WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(parseItem(item));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/items/:id
router.delete('/:id', (req, res) => {
  const db = getDb();
  const result = db.prepare('DELETE FROM items WHERE id = ? AND telegram_user_id = ?')
    .run(req.params.id, req.userId);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// PATCH /api/items/:id/tags
router.patch('/:id/tags', (req, res) => {
  const db = getDb();
  const { tags } = req.body;
  const category = tags.length > 0 ? capitalize(tags[0]) : 'Uncategorized';

  const result = db.prepare(`
    UPDATE items SET tags = ?, category = ? WHERE id = ? AND telegram_user_id = ?
  `).run(JSON.stringify(tags), category, req.params.id, req.userId);

  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id);
  res.json(parseItem(item));
});

function parseItem(row) {
  return {
    ...row,
    tags: JSON.parse(row.tags || '[]'),
    metadata: JSON.parse(row.metadata || '{}'),
  };
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

module.exports = router;
