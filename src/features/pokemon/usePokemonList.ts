import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@redux/store';
import { queryPaged, PokemonRow } from '@services/db/pokemonDao';
import { syncListPage } from './sync';
import { syncTypes } from './typesSync';

const PAGE_SIZE = 50;

/** Requirement: List Screen - Data sourced from DB with initial network hydration and error state */
export function usePokemonList(scope: 'list' | 'favorites' = 'list') {
  const dispatch = useDispatch();
  const { searchText, selectedTypeIds } = useSelector((s: RootState) => s.filters[scope]);
  const [items, setItems] = useState<PokemonRow[]>([]);
  const [offset, setOffset] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [initialError, setInitialError] = useState<string | null>(null);
  const isFetchingNext = useRef(false);

  useEffect(() => {
    // on mount, ensure types are synced
    dispatch<any>(syncTypes());
  }, [dispatch]);

  const filters = useMemo(() => ({ search: searchText, typeIds: selectedTypeIds }), [
    searchText,
    selectedTypeIds,
  ]);

  useEffect(() => {
    // Reset when filters change
    setOffset(0);
  }, [filters.search, JSON.stringify(filters.typeIds)]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      try {
        const rows = await queryPaged({
          search: filters.search,
          typeIds: filters.typeIds,
          limit: PAGE_SIZE,
          offset: 0,
        });
        if (!cancelled) {
          setItems(rows);
          setOffset(rows.length);
          setInitialError(null);
        }
        if (rows.length === 0) {
          // kick network sync of first page to hydrate DB
          await dispatch<any>(syncListPage(PAGE_SIZE, 0));
          const after = await queryPaged({
            search: filters.search,
            typeIds: filters.typeIds,
            limit: PAGE_SIZE,
            offset: 0,
          });
          if (!cancelled) {
            setItems(after);
            setOffset(after.length);
          }
        }
      } catch (e) {
        if (!cancelled) setInitialError('Could not load data. Please check your connection.');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [filters.search, JSON.stringify(filters.typeIds), dispatch]);

  const fetchNext = async () => {
    if (isFetchingNext.current) return;
    isFetchingNext.current = true;
    try {
      const rows = await queryPaged({
        search: filters.search,
        typeIds: filters.typeIds,
        limit: PAGE_SIZE,
        offset,
      });
      if (rows.length < PAGE_SIZE && filters.search === '' && (filters.typeIds?.length ?? 0) === 0) {
        // likely need to sync next page
        await dispatch<any>(syncListPage(PAGE_SIZE, offset));
        const after = await queryPaged({
          search: filters.search,
          typeIds: filters.typeIds,
          limit: PAGE_SIZE,
          offset,
        });
        setItems(prev => [...prev, ...after]);
        setOffset(prev => prev + after.length);
      } else {
        setItems(prev => [...prev, ...rows]);
        setOffset(prev => prev + rows.length);
      }
    } finally {
      isFetchingNext.current = false;
    }
  };

  return { items, isLoading, initialError, fetchNext };
}


