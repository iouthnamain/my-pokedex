import EmptyState from '@components/EmptyState';
import { ErrorBoundary } from '@components/ErrorBoundary';
import PokemonListItem from '@components/PokemonListItem';
import SearchBar from '@components/SearchBar';
import TypeChips from '@components/TypeChips';
import { useFavoritesList } from '@features/pokemon/useFavoritesList';
import { setSearchText, toggleTypeId } from '@redux/slices/filtersSlice';
import { useAppDispatch, useAppSelector } from '@redux/store';
import { theme } from '@utils/theme';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';

export default function FavoritesScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { searchText, selectedTypeIds } = useAppSelector(s => s.filters.favorites);
  // Requirement: Favorites Screen - Real-time Updates via Redux favorites mirror
  const { items, loading } = useFavoritesList();

  return (
    <ErrorBoundary>
    <View style={styles.screen}>
      {loading ? (
        <View style={styles.center}><ActivityIndicator /></View>
      ) : (
        <FlatList
          contentContainerStyle={styles.listContent}
          data={items}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => (
            <PokemonListItem
              id={item.id}
              name={item.name}
              imageUrl={item.image_url}
              onPress={id => router.push(`/pokemon/${id}`)}
            />
          )}
          getItemLayout={(data, index) => ({ length: 88, offset: 88 * index, index })}
          ListHeaderComponent={
            <View style={{ paddingTop: theme.spacing(2) }}>
              <SearchBar
                placeholder="Search favorites"
                value={searchText}
                onChange={t => dispatch(setSearchText({ scope: 'favorites', searchText: t }))}
              />
              <TypeChips
                selectedTypeIds={selectedTypeIds}
                onToggle={id => dispatch(toggleTypeId({ scope: 'favorites', typeId: id }))}
              />
            </View>
          }
          ListEmptyComponent={<EmptyState title="No favorites yet" subtitle="Add some from the list" emoji="⭐" />}
          removeClippedSubviews
          windowSize={10}
          initialNumToRender={12}
        />
      )}
    </View>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  listContent: { padding: theme.spacing(3), paddingTop: 0, gap: theme.spacing(2) }
});


