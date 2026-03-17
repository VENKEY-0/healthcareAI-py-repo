import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const databaseDir = path.resolve(process.cwd(), "..", "database");
const databasePath = path.join(databaseDir, "medicheck.db");

if (!fs.existsSync(databaseDir)) {
    fs.mkdirSync(databaseDir, { recursive: true });
}

const db = new Database(databasePath);

db.exec(`
  CREATE TABLE IF NOT EXISTS search_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    query TEXT NOT NULL,
    searched_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS drug_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    payload TEXT NOT NULL,
    cached_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

export function addSearchHistory(query) {
    const stmt = db.prepare("INSERT INTO search_history (query) VALUES (?)");
    stmt.run(query);
}

export function getCachedDrug(name) {
    const stmt = db.prepare("SELECT payload, cached_at FROM drug_cache WHERE name = ?");
    return stmt.get(name.toLowerCase());
}

export function upsertDrugCache(name, payload) {
    const stmt = db.prepare(`
    INSERT INTO drug_cache (name, payload, cached_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(name)
    DO UPDATE SET payload = excluded.payload, cached_at = CURRENT_TIMESTAMP
  `);

    stmt.run(name.toLowerCase(), JSON.stringify(payload));
}

export function getAutocompleteFromCache(partial) {
    const stmt = db.prepare(`
    SELECT name
    FROM drug_cache
    WHERE name LIKE ?
    ORDER BY cached_at DESC
    LIMIT 8
  `);

    return stmt.all(`${partial.toLowerCase()}%`).map((row) => row.name);
}

export default db;
