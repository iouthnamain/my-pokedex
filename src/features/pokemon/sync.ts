import { getPokemonByIdOrName, listPokemonPage } from '@services/api/pokemon';
import { upsertPokemon } from '@services/db/pokemonDao';

/**
 * Fetches a Pokemon's detailed data from the API and upserts it into the local database.
 * This supports the offline-first architecture by pre-populating the database.
 *
 * @param name - The Pokemon name or ID to fetch
 */
async function fetchAndUpsertDetail(name: string): Promise<void> {
  const detail = await getPokemonByIdOrName(name);
  await upsertPokemon(detail);
}

/**
 * Splits an array into chunks of a specified size.
 * Useful for batching operations to control concurrency.
 *
 * @param arr - The array to chunk
 * @param size - The size of each chunk
 * @returns Array of chunks
 * @example
 * chunk([1, 2, 3, 4, 5], 2) // returns [[1, 2], [3, 4], [5]]
 */
function chunk<T>(arr: T[], size: number): T[][] {
  const res: T[][] = [];
  for (let i = 0; i < arr.length; i += size) res.push(arr.slice(i, i + size));
  return res;
}

type UISetters = {
  setLoading: (isLoading: boolean) => void;
  setLastError: (error: string | null) => void;
};

/**
 * Syncs a page of Pokemon data from the API to the local database.
 * Implements an offline-first strategy by fetching list data and then hydrating
 * detailed Pokemon information in batches to avoid API rate limits.
 *
 * The sync process:
 * 1. Fetches a page of Pokemon list results
 * 2. Extracts Pokemon names from the results
 * 3. Processes names in batches of 6 (to limit concurrent API calls)
 * 4. For each batch, fetches and stores detailed Pokemon data
 *
 * @param limit - Number of Pokemon to fetch per page
 * @param offset - Offset for pagination
 * @param uiSetters - UI state setters for loading and error states
 */
export async function syncListPage(
  limit: number,
  offset: number,
  uiSetters: UISetters
): Promise<void> {
  /** Requirement: Offline-first - Background hydration of list and details */
  try {
    uiSetters.setLoading(true);
    console.log(`[sync] list page start limit=${limit} offset=${offset}`);
    
    // Fetch the list page from API
    const page = await listPokemonPage(limit, offset);
    
    // Extract Pokemon names from the page results
    const names = page.results.map(r => r.name);
    
    // Split into batches of 6 to bound concurrency and avoid API rate limits
    // This ensures we don't overwhelm the API with too many simultaneous requests
    const batches = chunk(names, 6);
    
    // Process each batch sequentially, but all items within a batch concurrently
    for (const batch of batches) {
      await Promise.all(batch.map(name => fetchAndUpsertDetail(name)));
    }
    
    console.log(`[sync] list page done names=${names.length}`);
    uiSetters.setLastError(null);
  } catch (e: any) {
    console.warn('[sync] list page error', e?.message ?? e);
    uiSetters.setLastError('Could not load data. Please check your connection.');
  } finally {
    uiSetters.setLoading(false);
  }
}
