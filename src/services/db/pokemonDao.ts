import { withTransaction, openDatabase } from './db';
import type { PokemonDetails } from '@services/api/pokemon';

export type QueryParams = {
  search?: string;
  typeIds?: number[];
  limit: number;
  offset: number;
};

/** Requirement: Offline-first - Cache detail records into local DB */
export async function upsertPokemon(detail: PokemonDetails): Promise<void> {
  await withTransaction(async tx => {
    const imageUrl = detail.sprites?.front_default ?? null;
    await tx.executeSqlAsync(
      `INSERT INTO pokemon (id, name, image_url, height, weight, base_experience, raw_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         name=excluded.name,
         image_url=excluded.image_url,
         height=excluded.height,
         weight=excluded.weight,
         base_experience=excluded.base_experience,
         raw_json=excluded.raw_json`,
      [
        detail.id,
        detail.name,
        imageUrl,
        detail.height,
        detail.weight,
        detail.base_experience,
        JSON.stringify(detail),
      ]
    );

    // Upsert types and join table
    for (const t of detail.types) {
      const typeName = t.type.name;
      // type id from URL (last segment)
      const parts = t.type.url.split('/').filter(Boolean);
      const typeId = Number(parts[parts.length - 1]);
      await tx.executeSqlAsync(
        `INSERT INTO type (id, name) VALUES (?, ?)
         ON CONFLICT(id) DO UPDATE SET name=excluded.name`,
        [typeId, typeName]
      );
      await tx.executeSqlAsync(
        `INSERT OR IGNORE INTO pokemon_type (pokemon_id, type_id) VALUES (?, ?)`,
        [detail.id, typeId]
      );
    }
  });
}

export async function getPokemonById(id: number) {
  const db = await openDatabase();
  const res = await db.getFirstAsync(
    `SELECT id, name, image_url, height, weight, base_experience, raw_json FROM pokemon WHERE id = ?`,
    [id]
  );
  return res ?? null;
}

export type PokemonRow = {
  id: number;
  name: string;
  image_url: string | null;
};

export async function queryPaged(params: QueryParams): Promise<PokemonRow[]> {
  const { search, typeIds, limit, offset } = params;
  const db = await openDatabase();

  const where: string[] = [];
  const args: (string | number)[] = [];

  if (search && search.trim().length > 0) {
    where.push(`p.name LIKE ?`);
    args.push(`%${search.trim()}%`);
  }

  if (typeIds && typeIds.length > 0) {
    where.push(
      `p.id IN (
        SELECT pt.pokemon_id FROM pokemon_type pt WHERE pt.type_id IN (${typeIds
          .map(() => '?')
          .join(',')})
      )`
    );
    args.push(...typeIds);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const rows = await db.getAllAsync<PokemonRow>(
    `SELECT p.id, p.name, p.image_url
     FROM pokemon p
     ${whereSql}
     ORDER BY p.id ASC
     LIMIT ? OFFSET ?`,
    [...args, limit, offset]
  );

  return rows;
}


