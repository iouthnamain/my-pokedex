import { configureStore } from '@reduxjs/toolkit';
import ui from './slices/uiSlice';
import filters from './slices/filtersSlice';
import favorites from './slices/favoritesSlice';

export const store = configureStore({
  reducer: { ui, filters, favorites },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;


