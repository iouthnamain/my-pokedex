import { AppDispatch } from '@redux/store';
import { setLastError, setSyncing } from '@redux/slices/uiSlice';
import { listPokemonPage, getPokemonByIdOrName } from '@services/api/pokemon';
import { upsertPokemon } from '@services/db/pokemonDao';

async function fetchAndUpsertDetail(name: string): Promise<void> {
  const detail = await getPokemonByIdOrName(name);
  await upsertPokemon(detail);
}

function chunk<T>(arr: T[], size: number): T[][] {
  const res: T[][] = [];
  for (let i = 0; i < arr.length; i += size) res.push(arr.slice(i, i + size));
  return res;
}

export function syncListPage(limit: number, offset: number) {
  /** Requirement: Offline-first - Background hydration of list and details */
  return async (dispatch: AppDispatch) => {
    try {
      dispatch(setSyncing(true));
      console.log(`[sync] list page start limit=${limit} offset=${offset}`);
      const page = await listPokemonPage(limit, offset);
      // Bound concurrency to avoid API strain
      const names = page.results.map(r => r.name);
      const batches = chunk(names, 6);
      for (const b of batches) {
        await Promise.all(b.map(n => fetchAndUpsertDetail(n)));
      }
      console.log(`[sync] list page done names=${names.length}`);
      dispatch(setLastError(null));
    } catch (e: any) {
      console.warn('[sync] list page error', e?.message ?? e);
      dispatch(setLastError('Could not load data. Please check your connection.'));
    } finally {
      dispatch(setSyncing(false));
    }
  };
}


