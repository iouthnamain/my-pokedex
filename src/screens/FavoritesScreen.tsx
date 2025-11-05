import React from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import SearchBar from '@components/SearchBar';
import TypeChips from '@components/TypeChips';
import PokemonListItem from '@components/PokemonListItem';
import { RootState } from '@redux/store';
import { setSearchText, toggleTypeId } from '@redux/slices/filtersSlice';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { useFavoritesList } from '@features/pokemon/useFavoritesList';

export default function FavoritesScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { searchText, selectedTypeIds } = useSelector((s: RootState) => s.filters.favorites);
  // Requirement: Favorites Screen - Real-time Updates via Redux favorites mirror
  const { items, loading } = useFavoritesList();

  return (
    <View style={{ flex: 1 }}>
      {/* Requirement: Favorites Screen - Search + Category Filters */}
      <SearchBar
        placeholder="Search favorites"
        value={searchText}
        onChange={t => dispatch(setSearchText({ scope: 'favorites', searchText: t }))}
      />
      <TypeChips
        selectedTypeIds={selectedTypeIds}
        onToggle={id => dispatch(toggleTypeId({ scope: 'favorites', typeId: id }))}
      />
      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator />
        </View>
      ) : items.length === 0 ? (
        // Requirement: Favorites Screen - Empty State
        <View style={{ padding: 16 }}>
          <Text>You have no favorites yet</Text>
        </View>
      ) : (
        // Requirement: Favorites Screen - Data Display (LazyColumn) & DB-only Source
        <FlatList
          data={items}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => (
            <PokemonListItem
              id={item.id}
              name={item.name}
              imageUrl={item.image_url}
              onPress={id => navigation.navigate('Detail', { pokemonId: id })}
            />
          )}
        />
      )}
    </View>
  );
}


