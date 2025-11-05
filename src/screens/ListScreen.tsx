import React, { useCallback } from 'react';
import { View, Text, ActivityIndicator, FlatList } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import SearchBar from '@components/SearchBar';
import TypeChips from '@components/TypeChips';
import PokemonListItem from '@components/PokemonListItem';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../App';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { setSearchText, toggleTypeId } from '@redux/slices/filtersSlice';
import { RootState } from '@redux/store';
import { usePokemonList } from '@features/pokemon/usePokemonList';

export default function ListScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { searchText, selectedTypeIds } = useSelector((s: RootState) => s.filters.list);
  const { items, isLoading, initialError, fetchNext } = usePokemonList('list');

  const onPressItem = useCallback(
    (id: number) => navigation.navigate('Detail', { pokemonId: id }),
    [navigation]
  );

  return (
    <View style={{ flex: 1 }}>
      <SearchBar
        placeholder="Search Pokémon"
        value={searchText}
        onChange={t => dispatch(setSearchText({ scope: 'list', searchText: t }))}
      />
      <TypeChips
        selectedTypeIds={selectedTypeIds}
        onToggle={id => dispatch(toggleTypeId({ scope: 'list', typeId: id }))}
      />
      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator />
        </View>
      ) : initialError ? (
        <View style={{ padding: 16 }}>
          <Text>{initialError}</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => (
            <PokemonListItem id={item.id} name={item.name} imageUrl={item.image_url} onPress={onPressItem} />
          )}
          onEndReachedThreshold={0.5}
          onEndReached={fetchNext}
        />
      )}
    </View>
  );
}


