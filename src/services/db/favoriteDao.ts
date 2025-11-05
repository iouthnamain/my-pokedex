import { withTransaction, openDatabase } from './db';

/** Requirement: Detail Screen - Favorite Button (toggle add) */
export async function addFavorite(pokemonId: number): Promise<void> {
  await withTransaction(async tx => {
    await tx.executeSqlAsync(
      `INSERT OR REPLACE INTO favorite (pokemon_id, created_at) VALUES (?, ?)`,
      [pokemonId, Date.now()]
    );
  });
}

/** Requirement: Detail Screen - Favorite Button (toggle remove) */
export async function removeFavorite(pokemonId: number): Promise<void> {
  await withTransaction(async tx => {
    await tx.executeSqlAsync(`DELETE FROM favorite WHERE pokemon_id = ?`, [pokemonId]);
  });
}

/** Requirement: Detail/Favorites - Reflect favorite state from DB */
export async function isFavorite(pokemonId: number): Promise<boolean> {
  const db = await openDatabase();
  const row = await db.getFirstAsync<{ pokemon_id: number }>(
    `SELECT pokemon_id FROM favorite WHERE pokemon_id = ?`,
    [pokemonId]
  );
  return !!row;
}

export type FavoriteListRow = { id: number; name: string; image_url: string | null };

export async function listFavorites(params: {
  search?: string;
  typeIds?: number[];
}): Promise<FavoriteListRow[]> {
  const db = await openDatabase();
  const { search, typeIds } = params;
  const where: string[] = ['f.pokemon_id = p.id'];
  const args: (string | number)[] = [];

  if (search && search.trim()) {
    where.push('p.name LIKE ?');
    args.push(`%${search.trim()}%`);
  }
  if (typeIds && typeIds.length) {
    where.push(
      `p.id IN (SELECT pt.pokemon_id FROM pokemon_type pt WHERE pt.type_id IN (${typeIds
        .map(() => '?')
        .join(',')}))`
    );
    args.push(...typeIds);
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;

  const rows = await db.getAllAsync<FavoriteListRow>(
    `SELECT p.id, p.name, p.image_url
     FROM pokemon p JOIN favorite f ON f.pokemon_id = p.id
     ${whereSql}
     ORDER BY f.created_at DESC`,
    args
  );
  return rows;
}


