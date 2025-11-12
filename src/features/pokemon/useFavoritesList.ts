import { useEffect, useMemo, useState } from 'react';
import { useFilters } from '@context/FiltersContext';
import { useFavorites } from '@context/FavoritesContext';
import { listFavorites, FavoriteListRow } from '@services/db/favoriteDao';
import { arraySignature } from '@utils/arrayUtils';

/** Requirement: Favorites Screen - DB-only list with real-time updates */
export function useFavoritesList() {
  const { filters: filtersContext } = useFilters();
  const { searchText, selectedTypeIds } = filtersContext.favorites;
  const { favoriteIds } = useFavorites();
  const favoriteIdsSignature = Object.keys(favoriteIds).join(',');
  const [items, setItems] = useState<FavoriteListRow[]>([]);
  const [loading, setLoading] = useState(true);

  const filters = useMemo(() => ({ search: searchText, typeIds: selectedTypeIds }), [
    searchText,
    selectedTypeIds,
  ]);

  const typeIdsSignature = useMemo(() => arraySignature(selectedTypeIds), [selectedTypeIds]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const rows = await listFavorites({ search: filters.search, typeIds: filters.typeIds });
      if (!cancelled) setItems(rows);
      if (!cancelled) setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [filters.search, typeIdsSignature, favoriteIdsSignature]);

  return { items, loading };
}


