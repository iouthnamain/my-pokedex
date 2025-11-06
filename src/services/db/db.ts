import { Platform } from 'react-native';

// Type-only imports to avoid bundling issues on web
import type * as SQLiteTypes from 'expo-sqlite';

// Conditionally import SQLite only on native platforms
let SQLite: typeof SQLiteTypes | null = null;

if (Platform.OS !== 'web') {
  try {
    // Dynamic require to avoid bundling on web
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    SQLite = require('expo-sqlite');
  } catch (e) {
    console.warn('Failed to load expo-sqlite:', e);
  }
}

// Type definitions from expo-sqlite
export type SQLiteDatabase = SQLiteTypes.SQLiteDatabase;
// Transaction type - defined based on actual usage (has executeSqlAsync method)
export interface SQLTransactionAsync {
  executeSqlAsync(sql: string, args?: any[]): Promise<SQLiteTypes.SQLiteRunResult>;
}

let dbInstance: SQLiteDatabase | null = null;
let openPromise: Promise<SQLiteDatabase> | null = null;

const CURRENT_SCHEMA_VERSION = 1;

type Migration = {
  version: number;
  up: (db: SQLiteDatabase) => Promise<void>;
};

// Define migrations in order
const migrations: Migration[] = [
  {
    version: 1,
    up: async (db: SQLiteDatabase) => {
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
    },
  },
  // Future migrations can be added here:
  // {
  //   version: 2,
  //   up: async (db) => {
  //     await db.execAsync(`ALTER TABLE pokemon ADD COLUMN new_field TEXT;`);
  //   },
  // },
];

async function getCurrentVersion(db: SQLiteDatabase): Promise<number> {
  try {
    // Check if schema_version table exists
    const result = await db.getFirstAsync<{ version: number }>(
      `SELECT version FROM schema_version ORDER BY version DESC LIMIT 1`
    );
    return result?.version ?? 0;
  } catch {
    // Table doesn't exist yet, return 0
    return 0;
  }
}

async function setVersion(db: SQLiteDatabase, version: number): Promise<void> {
  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER PRIMARY KEY NOT NULL,
      applied_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    );`
  );
  // Use executeSqlAsync for parameterized queries
  await db.runAsync(`INSERT OR REPLACE INTO schema_version (version, applied_at) VALUES (?, strftime('%s', 'now'))`, [version]);
}

async function runMigrations(db: SQLiteDatabase): Promise<void> {
  const currentVersion = await getCurrentVersion(db);
  
  if (currentVersion >= CURRENT_SCHEMA_VERSION) {
    // Already up to date
    return;
  }
  
  // Run migrations that haven't been applied yet
  const migrationsToRun = migrations.filter(m => m.version > currentVersion);
  
  for (const migration of migrationsToRun) {
    try {
      await migration.up(db);
      await setVersion(db, migration.version);
      console.log(`Migration ${migration.version} applied successfully`);
    } catch (error) {
      console.error(`Failed to apply migration ${migration.version}:`, error);
      throw new Error(`Migration ${migration.version} failed: ${error}`);
    }
  }
}

export async function openDatabase(): Promise<SQLiteDatabase> {
  if (Platform.OS === 'web') {
    throw new Error('SQLite is not supported on web platform. Please use a native platform (iOS/Android).');
  }
  
  if (!SQLite) {
    throw new Error('SQLite module is not available');
  }
  
  if (dbInstance) return dbInstance;
  if (openPromise) return openPromise;
  openPromise = (async () => {
    const db = await SQLite!.openDatabaseAsync('pokedex.db');
    await runMigrations(db);
    dbInstance = db;
    openPromise = null;
    return dbInstance;
  })();
  return openPromise;
}

// Serialize write operations to avoid nested/concurrent transactions on Android
let writeQueue: Promise<any> = Promise.resolve();

export async function withTransaction<T>(
  fn: (tx: SQLTransactionAsync) => Promise<T>
): Promise<T> {
  if (Platform.OS === 'web') {
    throw new Error('SQLite is not supported on web platform. Please use a native platform (iOS/Android).');
  }
  
  if (!SQLite) {
    throw new Error('SQLite module is not available');
  }
  
  // Queue this write to ensure transactions do not overlap
  const run = async (): Promise<T> => {
    const db = await openDatabase();
    // Some SDK versions may not pass a tx argument to the callback. Provide a shim.
    const txShim: SQLTransactionAsync = {
      executeSqlAsync: (sql: string, args?: any[]) => db.runAsync(sql, args ?? [])
    };
    let result!: T;
    await db.withTransactionAsync(async () => {
      result = await fn(txShim);
    });
    return result;
  };

  writeQueue = writeQueue.then(run, run);
  return writeQueue as Promise<T>;
}


