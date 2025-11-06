import Card from '@components/Card';
import { ErrorBoundary } from '@components/ErrorBoundary';
import TypeChip from '@components/TypeChip';
import { usePokemonDetails } from '@features/pokemon/usePokemonDetails';
import { addFavoriteId, removeFavoriteId } from '@redux/slices/favoritesSlice';
import { useAppDispatch, useAppSelector } from '@redux/store';
import { addFavorite, isFavorite, removeFavorite } from '@services/db/favoriteDao';
import { theme } from '@utils/theme';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  pokemonId: number;
};

export default function DetailScreen({ pokemonId }: Props) {
  // Requirement: Detail Screen - Navigation (receives unique ID argument)
  const { data, loading } = usePokemonDetails(pokemonId);
  const dispatch = useAppDispatch();
  const isFav = useAppSelector(s => !!s.favorites.ids[pokemonId]);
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
      <View style={styles.center}> 
        <ActivityIndicator />
      </View>
    );
  }

  const imageUrl = data?.sprites?.front_default ?? null;
  const types = (data?.types ?? []).map((t: any) => t.type.name);

  return (
    <ErrorBoundary>
    <View style={styles.screen}>
      <View style={styles.header}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]} />
        )}
        <Text style={styles.title}>{data.name} #{data.id}</Text>
        <View style={styles.typeRow}>
          {types.map(t => (
            <TypeChip key={t} type={t} />
          ))}
        </View>
      </View>

      <Card style={{ marginHorizontal: theme.spacing(3), marginBottom: theme.spacing(2) }}>
        <Text style={styles.sectionTitle}>Basics</Text>
        <View style={styles.rowBetween}><Text style={styles.label}>Height</Text><Text style={styles.value}>{data.height}</Text></View>
        <View style={styles.rowBetween}><Text style={styles.label}>Weight</Text><Text style={styles.value}>{data.weight}</Text></View>
        <View style={styles.rowBetween}><Text style={styles.label}>Base XP</Text><Text style={styles.value}>{data.base_experience}</Text></View>
      </Card>

      <View style={styles.favWrap}>
        <TouchableOpacity onPress={toggleFavorite} style={[styles.favBtn, localFav && styles.favBtnActive]}>
          <Text style={[styles.favText, localFav && styles.favTextActive]}>
            {localFav ? '★ Favorited' : '☆ Favorite'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { alignItems: 'center', paddingTop: theme.spacing(6), paddingBottom: theme.spacing(3) },
  image: { width: 160, height: 160, borderRadius: theme.radius.md, backgroundColor: theme.colors.muted },
  imagePlaceholder: { opacity: 0.6 },
  title: { fontSize: 24, fontWeight: '700', textTransform: 'capitalize', color: theme.colors.text, marginTop: theme.spacing(2) },
  typeRow: { flexDirection: 'row', marginTop: theme.spacing(2) },
  sectionTitle: { color: theme.colors.text, fontSize: 18, fontWeight: '700', marginBottom: theme.spacing(2) },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginTop: theme.spacing(2) },
  label: { color: theme.colors.subtext },
  value: { color: theme.colors.text, fontWeight: '600' },
  favWrap: { alignItems: 'center', marginTop: theme.spacing(2) },
  favBtn: { paddingHorizontal: theme.spacing(5), paddingVertical: theme.spacing(2), borderRadius: theme.radius.pill, backgroundColor: theme.colors.card, borderWidth: StyleSheet.hairlineWidth, borderColor: theme.colors.border },
  favBtnActive: { backgroundColor: theme.colors.primary },
  favText: { color: theme.colors.text, fontWeight: '700' },
  favTextActive: { color: '#fff' }
});


