import { useFilters } from '@context/FiltersContext';
import { useUI } from '@context/UIContext';
import { PokemonRow, queryPaged } from '@services/db/pokemonDao';
import { arraySignature } from '@utils/arrayUtils';
import { useEffect, useMemo, useRef, useState } from 'react';
import { syncListPage } from './sync';
import { syncTypes } from './typesSync';

const PAGE_SIZE = 50;

/** Requirement: List Screen - Data sourced from DB with initial network hydration and error state */
export function usePokemonList(scope: 'list' | 'favorites' = 'list') {
  const { filters: filtersContext } = useFilters();
  const { searchText, selectedTypeIds } = filtersContext[scope];
  const { setLoading, setLastError } = useUI();
  const [items, setItems] = useState<PokemonRow[]>([]);
  const [offset, setOffset] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [initialError, setInitialError] = useState<string | null>(null);
  const isFetchingNext = useRef(false);

  useEffect(() => {
    // on mount, ensure types are synced
    syncTypes({ setLastError });
  }, [setLastError]);

  const filters = useMemo(() => ({ search: searchText, typeIds: selectedTypeIds }), [
    searchText,
    selectedTypeIds,
  ]);

  const typeIdsSignature = useMemo(() => arraySignature(selectedTypeIds), [selectedTypeIds]);

  useEffect(() => {
    // Reset when filters change
    setOffset(0);
  }, [filters.search, typeIdsSignature]);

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
        console.log('[list] initial query rows', rows.length);
        if (!cancelled) {
          setItems(rows);
          setOffset(rows.length);
          setInitialError(null);
        }
        if (rows.length === 0) {
          // kick network sync of first page to hydrate DB
          await syncListPage(PAGE_SIZE, 0, { setLoading, setLastError });
          const after = await queryPaged({
            search: filters.search,
            typeIds: filters.typeIds,
            limit: PAGE_SIZE,
            offset: 0,
          });
          console.log('[list] after sync query rows', after.length);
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
  }, [filters.search, typeIdsSignature, setLoading, setLastError]);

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
        await syncListPage(PAGE_SIZE, offset, { setLoading, setLastError });
        const after = await queryPaged({
          search: filters.search,
          typeIds: filters.typeIds,
          limit: PAGE_SIZE,
          offset,
        });
        setItems(prev => {
          const byId = new Map<number, PokemonRow>();
          for (const r of prev) byId.set(r.id, r);
          for (const r of after) byId.set(r.id, r);
          return Array.from(byId.values()).sort((a, b) => a.id - b.id);
        });
        setOffset(prev => prev + after.length);
      } else {
        setItems(prev => {
          const byId = new Map<number, PokemonRow>();
          for (const r of prev) byId.set(r.id, r);
          for (const r of rows) byId.set(r.id, r);
          return Array.from(byId.values()).sort((a, b) => a.id - b.id);
        });
        setOffset(prev => prev + rows.length);
      }
    } finally {
      isFetchingNext.current = false;
    }
  };

  // Fetch all pages into memory (only when no filters are applied)
  const fetchAll = async () => {
    if (filters.search !== '' || (filters.typeIds?.length ?? 0) > 0) return;
    // Prevent concurrent runs
    if (isFetchingNext.current) return;
    isFetchingNext.current = true;
    try {
      let localOffset = 0;
      let accumulating: PokemonRow[] = [];
      // Initial page may already be in state; start from 0 for simplicity
      for (;;) {
        let rows = await queryPaged({
          search: '',
          typeIds: [],
          limit: PAGE_SIZE,
          offset: localOffset,
        });

        if (rows.length === 0) {
          // attempt to hydrate next page from network, then re-query
          await syncListPage(PAGE_SIZE, localOffset, { setLoading, setLastError });
          rows = await queryPaged({ search: '', typeIds: [], limit: PAGE_SIZE, offset: localOffset });
          if (rows.length === 0) break;
        }

        accumulating = accumulating.concat(rows);
        localOffset += rows.length;

        // If fewer than a page returned after hydration, we reached the end
        if (rows.length < PAGE_SIZE) break;
      }

      // De-duplicate just in case
      const byId = new Map<number, PokemonRow>();
      for (const r of accumulating) byId.set(r.id, r);
      setItems(Array.from(byId.values()).sort((a, b) => a.id - b.id));
      setOffset(accumulating.length);
      setInitialError(null);
      setIsLoading(false);
    } finally {
      isFetchingNext.current = false;
    }
  };

  return { items, isLoading, initialError, fetchNext, fetchAll };
}


