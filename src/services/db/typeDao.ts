import { withTransaction, openDatabase } from './db';

export type TypeRow = { id: number; name: string };

export async function upsertTypes(types: TypeRow[]): Promise<void> {
  await withTransaction(async tx => {
    for (const t of types) {
      await tx.executeSqlAsync(
        `INSERT INTO type (id, name) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET name=excluded.name`,
        [t.id, t.name]
      );
    }
  });
}

export async function listTypes(): Promise<TypeRow[]> {
  const db = await openDatabase();
  const rows = await db.getAllAsync<TypeRow>(`SELECT id, name FROM type ORDER BY id ASC`);
  return rows;
}


