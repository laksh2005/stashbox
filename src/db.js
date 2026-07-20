import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';

const STASH_DIR = path.join(os.homedir(), '.stashbox');
const DB_PATH = path.join(STASH_DIR, 'db.sqlite');

let dbInstance = null;

/**
 * Opens (and lazily initializes) the local SQLite database.
 * Creates ~/.stashbox/db.sqlite and the schema on first run.
 */
export function getDb() {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(STASH_DIR)) {
    fs.mkdirSync(STASH_DIR, { recursive: true });
  }

  const isNewDb = !fs.existsSync(DB_PATH);
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  initSchema(db);

  if (isNewDb) {
    // no-op placeholder for future first-run seeding
  }

  dbInstance = db;
  return db;
}

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS snippets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      description TEXT DEFAULT '',
      tags TEXT DEFAULT '', -- comma-separated tags, denormalized for simplicity + FTS
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE VIRTUAL TABLE IF NOT EXISTS snippets_fts USING fts5(
      content,
      description,
      tags,
      content='snippets',
      content_rowid='id'
    );

    -- Keep the FTS index in sync with the source table automatically.
    CREATE TRIGGER IF NOT EXISTS snippets_ai AFTER INSERT ON snippets BEGIN
      INSERT INTO snippets_fts(rowid, content, description, tags)
      VALUES (new.id, new.content, new.description, new.tags);
    END;

    CREATE TRIGGER IF NOT EXISTS snippets_ad AFTER DELETE ON snippets BEGIN
      INSERT INTO snippets_fts(snippets_fts, rowid, content, description, tags)
      VALUES ('delete', old.id, old.content, old.description, old.tags);
    END;

    CREATE TRIGGER IF NOT EXISTS snippets_au AFTER UPDATE ON snippets BEGIN
      INSERT INTO snippets_fts(snippets_fts, rowid, content, description, tags)
      VALUES ('delete', old.id, old.content, old.description, old.tags);
      INSERT INTO snippets_fts(rowid, content, description, tags)
      VALUES (new.id, new.content, new.description, new.tags);
    END;
  `);
}

export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

export { DB_PATH, STASH_DIR };
