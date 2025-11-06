import EmptyState from '@components/EmptyState';
import { ErrorBoundary } from '@components/ErrorBoundary';
import PokemonListItem from '@components/PokemonListItem';
import SearchBar from '@components/SearchBar';
import TypeChips from '@components/TypeChips';
import { usePokemonList } from '@features/pokemon/usePokemonList';
import { setSearchText, toggleTypeId } from '@redux/slices/filtersSlice';
import { useAppDispatch, useAppSelector } from '@redux/store';
import { theme } from '@utils/theme';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

export default function ListScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { searchText, selectedTypeIds } = useAppSelector(s => s.filters.list);
  const { items, isLoading, initialError, fetchNext, fetchAll } = usePokemonList('list');
  const isSyncing = useAppSelector(s => s.ui.isSyncing);
  // Load entire Pokédex on mount
  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPressItem = useCallback(
    (id: number) => router.push(`/pokemon/${id}`),
    [router]
  );

  return (
    <ErrorBoundary>
    <View style={styles.screen}>
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator />
        </View>
      ) : initialError ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{initialError}</Text>
        </View>
      ) : (
        <FlatList
          contentContainerStyle={styles.listContent}
          data={items}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => (
            <PokemonListItem id={item.id} name={item.name} imageUrl={item.image_url} onPress={onPressItem} />
          )}
          getItemLayout={(data, index) => ({ length: 88, offset: 88 * index, index })}
          ListHeaderComponent={
            <View style={{ paddingTop: theme.spacing(2) }}>
              <SearchBar
                placeholder="Search Pokémon"
                value={searchText}
                onChange={t => dispatch(setSearchText({ scope: 'list', searchText: t }))}
              />
              <TypeChips
                selectedTypeIds={selectedTypeIds}
                onToggle={id => dispatch(toggleTypeId({ scope: 'list', typeId: id }))}
              />
            </View>
          }
          ListEmptyComponent={<EmptyState title="No results" subtitle="Try a different search or filter" />}
          onEndReachedThreshold={0.5}
          onEndReached={fetchNext}
          removeClippedSubviews
          windowSize={10}
          initialNumToRender={12}
        />
      )}
      {isSyncing && (
        <View style={styles.sync}>
          <Text style={{ color: '#fff' }}>Syncing…</Text>
        </View>
      )}
    </View>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  listContent: { padding: theme.spacing(3), paddingTop: 0, gap: theme.spacing(2) },
  errorBox: { padding: theme.spacing(3) },
  errorText: { color: theme.colors.text },
  sync: { position: 'absolute', bottom: 12, right: 12, backgroundColor: '#0008', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 }
});


