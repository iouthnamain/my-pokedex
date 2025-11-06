import { api, apiCallWithRetry, NamedAPIResource } from './client';

export type PokemonListResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: NamedAPIResource[];
};

export async function listPokemonPage(limit: number, offset: number) {
  return apiCallWithRetry(async () => {
    const { data } = await api.get<PokemonListResponse>(`/pokemon`, {
      params: { limit, offset },
    });
    return data;
  });
}

export type PokemonType = {
  slot: number;
  type: { name: string; url: string };
};

export type PokemonDetails = {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  sprites: { front_default?: string | null };
  types: PokemonType[];
};

export async function getPokemonByIdOrName(idOrName: number | string) {
  return apiCallWithRetry(async () => {
    const { data } = await api.get<PokemonDetails>(`/pokemon/${idOrName}`);
    return data;
  });
}

export type TypeListResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: { name: string; url: string }[];
};

export async function listTypes() {
  return apiCallWithRetry(async () => {
    const { data } = await api.get<TypeListResponse>(`/type`);
    return data;
  });
}


