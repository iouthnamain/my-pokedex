import { useEffect, useState } from 'react';
import { getPokemonById } from '@services/db/pokemonDao';
import { getPokemonByIdOrName } from '@services/api/pokemon';
import { upsertPokemon } from '@services/db/pokemonDao';

export function usePokemonDetails(pokemonId: number) {
  const [data, setData] = useState<null | any>(null);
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
        } catch {}
      } else {
        try {
          const fresh = await getPokemonByIdOrName(pokemonId);
          await upsertPokemon(fresh);
          if (!cancelled) setData(fresh);
        } catch {}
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


