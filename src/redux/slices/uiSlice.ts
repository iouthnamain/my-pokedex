import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type UIState = {
  isSyncing: boolean;
  lastError?: string | null;
};

const initialState: UIState = {
  isSyncing: false,
  lastError: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setSyncing(state, action: PayloadAction<boolean>) {
      state.isSyncing = action.payload;
    },
    setLastError(state, action: PayloadAction<string | null | undefined>) {
      state.lastError = action.payload ?? null;
    },
  },
});

export const { setSyncing, setLastError } = uiSlice.actions;
export default uiSlice.reducer;


