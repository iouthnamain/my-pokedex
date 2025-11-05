import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Image, ActivityIndicator, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { usePokemonDetails } from '@features/pokemon/usePokemonDetails';
import { addFavorite, isFavorite, removeFavorite } from '@services/db/favoriteDao';
import { useDispatch, useSelector } from 'react-redux';
import { addFavoriteId, removeFavoriteId } from '@redux/slices/favoritesSlice';
import { RootState } from '@redux/store';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

export default function DetailScreen({ route }: Props) {
  const { pokemonId } = route.params;
  // Requirement: Detail Screen - Navigation (receives unique ID argument)
  const { data, loading } = usePokemonDetails(pokemonId);
  const dispatch = useDispatch();
  const isFav = useSelector((s: RootState) => !!s.favorites.ids[pokemonId]);
  const [localFav, setLocalFav] = useState<boolean>(isFav);

  useEffect(() => {
    setLocalFav(isFav);
  }, [isFav]);

  useEffect(() => {
    // initial hydrate from DB for favorites mirror if needed
    (async () => {
      if (!isFav) {
        const dbVal = await isFavorite(pokemonId);
        if (dbVal) {
          dispatch(addFavoriteId(pokemonId));
        }
      }
    })();
  }, [pokemonId, isFav, dispatch]);

  const toggleFavorite = useCallback(async () => {
    setLocalFav(prev => !prev);
    if (!localFav) {
      await addFavorite(pokemonId);
      dispatch(addFavoriteId(pokemonId));
    } else {
      await removeFavorite(pokemonId);
      dispatch(removeFavoriteId(pokemonId));
    }
  }, [localFav, pokemonId, dispatch]);

  if (loading || !data) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  const imageUrl = data?.sprites?.front_default ?? null;
  const types = (data?.types ?? []).map((t: any) => t.type.name);

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <View style={{ alignItems: 'center' }}>
        {/* Requirement: Detail Screen - Data Display */}
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={{ width: 160, height: 160 }} />
        ) : (
          <View style={{ width: 160, height: 160, backgroundColor: '#eee' }} />
        )}
        <Text style={{ fontSize: 24, fontWeight: '700', textTransform: 'capitalize', marginTop: 8 }}>
          {data.name} #{data.id}
        </Text>
        <Text style={{ marginTop: 4 }}>Types: {types.join(', ')}</Text>
      </View>

      <View style={{ marginTop: 16 }}>
        <Text>Height: {data.height}</Text>
        <Text>Weight: {data.weight}</Text>
        <Text>Base XP: {data.base_experience}</Text>
      </View>

      <View style={{ marginTop: 24, alignItems: 'center' }}>
        {/* Requirement: Detail Screen - Favorite Button (toggle & immediate state) */}
        <TouchableOpacity
          onPress={toggleFavorite}
          style={{
            backgroundColor: localFav ? '#ff5577' : '#ddd',
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: localFav ? '#fff' : '#333' }}>
            {localFav ? 'Unfavorite' : 'Favorite'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}


