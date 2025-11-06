import React from 'react';
import DetailScreen from '@/src/screens/DetailScreen';
import { useLocalSearchParams } from 'expo-router';

export default function PokemonDetailRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const pokemonId = id ? parseInt(id, 10) : NaN;
  if (!id || Number.isNaN(pokemonId)) return null;
  return <DetailScreen pokemonId={pokemonId} />;
}


