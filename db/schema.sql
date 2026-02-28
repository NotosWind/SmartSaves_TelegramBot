PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
    telegram_user_id TEXT PRIMARY KEY,
    username         TEXT,
    first_name       TEXT,
    created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS items (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    telegram_user_id TEXT NOT NULL,
    type             TEXT NOT NULL CHECK (type IN ('link','document','image','video','voice','text')),
    content          TEXT NOT NULL,
    caption          TEXT,
    tags             TEXT NOT NULL DEFAULT '[]',
    category         TEXT,
    metadata         TEXT NOT NULL DEFAULT '{}',
    created_at       TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (telegram_user_id) REFERENCES users(telegram_user_id)
);

CREATE INDEX IF NOT EXISTS idx_items_user    ON items(telegram_user_id);
CREATE INDEX IF NOT EXISTS idx_items_type    ON items(type);
CREATE INDEX IF NOT EXISTS idx_items_created ON items(created_at DESC);

CREATE VIRTUAL TABLE IF NOT EXISTS items_fts USING fts5(
    content, caption, tags, category,
    content='items', content_rowid='id'
);

CREATE TRIGGER IF NOT EXISTS items_ai AFTER INSERT ON items BEGIN
    INSERT INTO items_fts(rowid, content, caption, tags, category)
    VALUES (new.id, new.content, new.caption, new.tags, new.category);
END;

CREATE TRIGGER IF NOT EXISTS items_ad AFTER DELETE ON items BEGIN
    INSERT INTO items_fts(items_fts, rowid, content, caption, tags, category)
    VALUES ('delete', old.id, old.content, old.caption, old.tags, old.category);
END;

CREATE TRIGGER IF NOT EXISTS items_au AFTER UPDATE ON items BEGIN
    INSERT INTO items_fts(items_fts, rowid, content, caption, tags, category)
    VALUES ('delete', old.id, old.content, old.caption, old.tags, old.category);
    INSERT INTO items_fts(rowid, content, caption, tags, category)
    VALUES (new.id, new.content, new.caption, new.tags, new.category);
END;
