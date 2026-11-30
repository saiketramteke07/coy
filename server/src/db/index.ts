import Database from "better-sqlite3";
import path from "path";
import { seedProfiles } from "../seed";

export type Profile = {
  id: number;
  name: string;
  age: number;
  photo_url: string;
  bio: string;
  location: string;
  interests: string;
  has_liked_current_user: number;
};

export type PublicProfile = {
  id: number;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  location: string;
  interests: string[];
};

export function toPublic(p: Profile): PublicProfile {
  return {
    id: p.id,
    name: p.name,
    age: p.age,
    photoUrl: p.photo_url,
    bio: p.bio,
    location: p.location,
    interests: JSON.parse(p.interests),
  };
}

let _db: Database.Database | null = null;

export function getDb(dbPath?: string): Database.Database {
  if (_db) return _db;
  // In production, respect DATABASE_PATH env var so Railway volume mounts work
  const filePath = dbPath ?? process.env.DATABASE_PATH ?? path.join(__dirname, "..", "coy.db");
  _db = new Database(filePath);
  _db.pragma("journal_mode = WAL");
  initSchema(_db);
  seedProfiles(_db);
  return _db;
}

export function resetDb(): void {
  _db = null;
}

function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      photo_url TEXT NOT NULL,
      bio TEXT NOT NULL,
      location TEXT NOT NULL,
      interests TEXT NOT NULL,
      has_liked_current_user INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS swipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL UNIQUE REFERENCES profiles(id),
      action TEXT NOT NULL CHECK(action IN ('like','pass')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL UNIQUE REFERENCES profiles(id),
      matched_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}
