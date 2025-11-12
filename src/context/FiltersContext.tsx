import React, { createContext, useCallback, useContext, useState } from 'react';

/**
 * TabScope represents the different tabs/screens that can have independent filter states.
 * This allows the list and favorites tabs to maintain separate filter configurations.
 */
export type TabScope = 'list' | 'favorites';

type FiltersState = {
  [scope in TabScope]: {
    searchText: string;
    selectedTypeIds: number[];
  };
};

type FiltersContextType = {
  filters: FiltersState;
  setSearchText: (scope: TabScope, searchText: string) => void;
  setSelectedTypeIds: (scope: TabScope, typeIds: number[]) => void;
  toggleTypeId: (scope: TabScope, typeId: number) => void;
  clearFilters: (scope: TabScope) => void;
};

const FiltersContext = createContext<FiltersContextType | undefined>(undefined);

const initialState: FiltersState = {
  list: { searchText: '', selectedTypeIds: [] },
  favorites: { searchText: '', selectedTypeIds: [] },
};

/**
 * FiltersProvider manages filter state for different tabs (list and favorites).
 * Each tab maintains its own independent search text and selected type filters.
 * This allows users to have different filter configurations in different tabs.
 *
 * @param children - React children components
 */
export function FiltersProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<FiltersState>(initialState);

  /**
   * Sets the search text for a specific scope (tab).
   * @param scope - The tab scope ('list' or 'favorites')
   * @param searchText - The search text to set
   */
  const setSearchText = useCallback((scope: TabScope, searchText: string) => {
    setFilters(prev => ({
      ...prev,
      [scope]: { ...prev[scope], searchText },
    }));
  }, []);

  /**
   * Sets the selected type IDs for a specific scope (tab).
   * @param scope - The tab scope ('list' or 'favorites')
   * @param typeIds - Array of type IDs to set as selected
   */
  const setSelectedTypeIds = useCallback((scope: TabScope, typeIds: number[]) => {
    setFilters(prev => ({
      ...prev,
      [scope]: { ...prev[scope], selectedTypeIds: typeIds },
    }));
  }, []);

  /**
   * Toggles a type ID in the selected types for a specific scope.
   * If the type is already selected, it's removed; otherwise, it's added.
   * @param scope - The tab scope ('list' or 'favorites')
   * @param typeId - The type ID to toggle
   */
  const toggleTypeId = useCallback((scope: TabScope, typeId: number) => {
    setFilters(prev => {
      const set = new Set(prev[scope].selectedTypeIds);
      if (set.has(typeId)) {
        set.delete(typeId);
      } else {
        set.add(typeId);
      }
      return {
        ...prev,
        [scope]: { ...prev[scope], selectedTypeIds: Array.from(set) },
      };
    });
  }, []);

  /**
   * Clears all filters (search text and selected types) for a specific scope.
   * @param scope - The tab scope ('list' or 'favorites')
   */
  const clearFilters = useCallback((scope: TabScope) => {
    setFilters(prev => ({
      ...prev,
      [scope]: { searchText: '', selectedTypeIds: [] },
    }));
  }, []);

  return (
    <FiltersContext.Provider
      value={{
        filters,
        setSearchText,
        setSelectedTypeIds,
        toggleTypeId,
        clearFilters,
      }}
    >
      {children}
    </FiltersContext.Provider>
  );
}

/**
 * Hook to access the Filters context.
 * Must be used within a FiltersProvider.
 *
 * @returns The FiltersContextType with filters state and manipulation methods
 * @throws Error if used outside of FiltersProvider
 */
export function useFilters() {
  const context = useContext(FiltersContext);
  if (context === undefined) {
    throw new Error('useFilters must be used within a FiltersProvider');
  }
  return context;
}
