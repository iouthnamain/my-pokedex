import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type TabScope = 'list' | 'favorites';

type FiltersState = {
  [scope in TabScope]: {
    searchText: string;
    selectedTypeIds: number[];
  }
};

const initialState: FiltersState = {
  list: { searchText: '', selectedTypeIds: [] },
  favorites: { searchText: '', selectedTypeIds: [] },
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setSearchText(
      state,
      action: PayloadAction<{ scope: TabScope; searchText: string }>
    ) {
      const { scope, searchText } = action.payload;
      state[scope].searchText = searchText;
    },
    setSelectedTypeIds(
      state,
      action: PayloadAction<{ scope: TabScope; typeIds: number[] }>
    ) {
      const { scope, typeIds } = action.payload;
      state[scope].selectedTypeIds = typeIds;
    },
    toggleTypeId(
      state,
      action: PayloadAction<{ scope: TabScope; typeId: number }>
    ) {
      const { scope, typeId } = action.payload;
      const set = new Set(state[scope].selectedTypeIds);
      if (set.has(typeId)) set.delete(typeId);
      else set.add(typeId);
      state[scope].selectedTypeIds = Array.from(set);
    },
    clearFilters(state, action: PayloadAction<{ scope: TabScope }>) {
      const { scope } = action.payload;
      state[scope] = { searchText: '', selectedTypeIds: [] };
    },
  },
});

export const { setSearchText, setSelectedTypeIds, toggleTypeId, clearFilters } =
  filtersSlice.actions;
export default filtersSlice.reducer;


