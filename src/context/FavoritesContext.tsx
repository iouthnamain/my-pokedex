import { listFavorites } from '@services/db/favoriteDao';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

type FavoritesContextType = {
  favoriteIds: Record<number, true>;
  addFavoriteId: (id: number) => void;
  removeFavoriteId: (id: number) => void;
  setFavorites: (ids: number[]) => void;
  refreshFavorites: () => Promise<void>;
};

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

/**
 * FavoritesProvider manages the global state of favorited Pokemon.
 * Provides methods to add, remove, and refresh favorites from the database.
 * Uses a Record<number, true> structure for O(1) lookup performance.
 *
 * @param children - React children components
 */
export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<Record<number, true>>({});

  /**
   * Refreshes the favorites list from the database.
   * Converts the array of favorites to a Record for efficient lookup.
   */
  const refreshFavorites = useCallback(async () => {
    const favorites = await listFavorites({});
    const ids: Record<number, true> = {};
    for (const fav of favorites) {
      ids[fav.id] = true;
    }
    setFavoriteIds(ids);
  }, []);

  // Load favorites from database on mount
  useEffect(() => {
    refreshFavorites();
  }, [refreshFavorites]);

  /**
   * Adds a Pokemon ID to favorites.
   * @param id - The Pokemon ID to add
   */
  const addFavoriteId = useCallback((id: number) => {
    setFavoriteIds(prev => ({ ...prev, [id]: true }));
  }, []);

  /**
   * Removes a Pokemon ID from favorites.
   * @param id - The Pokemon ID to remove
   */
  const removeFavoriteId = useCallback((id: number) => {
    setFavoriteIds(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  /**
   * Sets the entire favorites list, replacing all existing favorites.
   * @param ids - Array of Pokemon IDs to set as favorites
   */
  const setFavorites = useCallback((ids: number[]) => {
    const next: Record<number, true> = {};
    for (const id of ids) {
      next[id] = true;
    }
    setFavoriteIds(next);
  }, []);

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        addFavoriteId,
        removeFavoriteId,
        setFavorites,
        refreshFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

/**
 * Hook to access the Favorites context.
 * Must be used within a FavoritesProvider.
 *
 * @returns The FavoritesContextType with favoriteIds and manipulation methods
 * @throws Error if used outside of FavoritesProvider
 */
export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
