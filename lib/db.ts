import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import { seedIfEmpty } from "@/lib/seed";

const DEFAULT_DB_PATH = "data/coy.db";

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age >= 18),
  photo_url TEXT NOT NULL,
  bio TEXT NOT NULL,
  location TEXT NOT NULL,
  interests TEXT NOT NULL,
  feed_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS incoming_likes (
  from_profile_id TEXT PRIMARY KEY REFERENCES profiles(id)
);

CREATE TABLE IF NOT EXISTS swipes (
  user_id TEXT NOT NULL,
  target_id TEXT NOT NULL REFERENCES profiles(id),
  action TEXT NOT NULL CHECK (action IN ('like', 'pass')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (user_id, target_id)
);

CREATE TABLE IF NOT EXISTS matches (
  user_id TEXT NOT NULL,
  profile_id TEXT NOT NULL REFERENCES profiles(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (user_id, profile_id)
);
`;

const globalForDb = globalThis as unknown as {
  __coyDb?: Database.Database;
  __coyDbPath?: string;
};

export function getDatabasePath(): string {
  return process.env.DATABASE_PATH?.trim() || DEFAULT_DB_PATH;
}

export function createDb(dbPath: string): Database.Database {
  if (dbPath !== ":memory:") {
    const dir = path.dirname(path.resolve(dbPath));
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA_SQL);
  return db;
}

export function getDb(): Database.Database {
  const targetPath = getDatabasePath();

  if (globalForDb.__coyDb && globalForDb.__coyDbPath === targetPath) {
    return globalForDb.__coyDb;
  }

  if (globalForDb.__coyDb) {
    globalForDb.__coyDb.close();
  }

  const db = createDb(targetPath);
  seedIfEmpty(db);
  globalForDb.__coyDb = db;
  globalForDb.__coyDbPath = targetPath;
  return db;
}

export function closeDb(): void {
  if (globalForDb.__coyDb) {
    globalForDb.__coyDb.close();
    globalForDb.__coyDb = undefined;
    globalForDb.__coyDbPath = undefined;
  }
}