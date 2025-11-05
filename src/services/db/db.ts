import * as SQLite from 'expo-sqlite';

export type SQLiteDatabase = SQLite.SQLiteDatabase;

let dbInstance: SQLiteDatabase | null = null;

export async function openDatabase(): Promise<SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  const db = await SQLite.openDatabaseAsync('pokedex.db');
  await runMigrations(db);
  dbInstance = db;
  return dbInstance;
}

async function runMigrations(db: SQLiteDatabase): Promise<void> {
  // Basic single-shot migrations. In production, track schema versions.
  await db.execAsync(
    `PRAGMA foreign_keys = ON;` +
      `CREATE TABLE IF NOT EXISTS pokemon (
        id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        image_url TEXT,
        height INTEGER,
        weight INTEGER,
        base_experience INTEGER,
        raw_json TEXT
      );
      CREATE TABLE IF NOT EXISTS type (
        id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL UNIQUE
      );
      CREATE TABLE IF NOT EXISTS pokemon_type (
        pokemon_id INTEGER NOT NULL,
        type_id INTEGER NOT NULL,
        PRIMARY KEY (pokemon_id, type_id),
        FOREIGN KEY (pokemon_id) REFERENCES pokemon(id) ON DELETE CASCADE,
        FOREIGN KEY (type_id) REFERENCES type(id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS favorite (
        pokemon_id INTEGER PRIMARY KEY NOT NULL,
        created_at INTEGER NOT NULL,
        FOREIGN KEY (pokemon_id) REFERENCES pokemon(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_pokemon_name ON pokemon(name);
      CREATE INDEX IF NOT EXISTS idx_type_name ON type(name);
      CREATE INDEX IF NOT EXISTS idx_pokemon_type_type_id ON pokemon_type(type_id);
      CREATE INDEX IF NOT EXISTS idx_favorite_created_at ON favorite(created_at);`
  );
}

export async function withTransaction<T>(
  fn: (tx: SQLite.SQLTransactionAsync) => Promise<T>
): Promise<T> {
  const db = await openDatabase();
  return db.withTransactionAsync(async tx => fn(tx));
}


