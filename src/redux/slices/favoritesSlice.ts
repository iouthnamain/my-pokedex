import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type FavoritesState = {
  ids: Record<number, true>;
};

const initialState: FavoritesState = {
  ids: {},
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    setFavorites(state, action: PayloadAction<number[]>) {
      const next: Record<number, true> = {};
      for (const id of action.payload) next[id] = true;
      state.ids = next;
    },
    addFavoriteId(state, action: PayloadAction<number>) {
      state.ids[action.payload] = true;
    },
    removeFavoriteId(state, action: PayloadAction<number>) {
      delete state.ids[action.payload];
    },
  },
});

export const { setFavorites, addFavoriteId, removeFavoriteId } = favoritesSlice.actions;
export default favoritesSlice.reducer;


