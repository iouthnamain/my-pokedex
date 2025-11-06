import { useEffect, useState } from 'react';
import { getPokemonById , upsertPokemon } from '@services/db/pokemonDao';
import { getPokemonByIdOrName, type PokemonDetails } from '@services/api/pokemon';


export function usePokemonDetails(pokemonId: number) {
  const [data, setData] = useState<PokemonDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const row = await getPokemonById(pokemonId);
      if (row) {
        const parsed = row.raw_json ? JSON.parse(row.raw_json) : null;
        if (!cancelled) setData(parsed ?? row);
        // Background refresh
        try {
          const fresh = await getPokemonByIdOrName(pokemonId);
          await upsertPokemon(fresh);
          if (!cancelled) setData(fresh);
        } catch (error) {
          console.error('Failed to refresh Pokemon details:', error);
          // Keep existing data on refresh failure
        }
      } else {
        try {
          const fresh = await getPokemonByIdOrName(pokemonId);
          await upsertPokemon(fresh);
          if (!cancelled) setData(fresh);
        } catch (error) {
          console.error('Failed to load Pokemon details:', error);
          if (!cancelled) {
            throw error; // Re-throw if no cached data available
          }
        }
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [pokemonId]);

  return { data, loading };
}


