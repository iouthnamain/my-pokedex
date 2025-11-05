import { AppDispatch } from '@redux/store';
import { listTypes } from '@services/api/pokemon';
import { upsertTypes } from '@services/db/typeDao';
import { setLastError } from '@redux/slices/uiSlice';

export function syncTypes() {
  /** Requirement: List/Favorites - Categories fetched automatically from data (types) */
  return async (dispatch: AppDispatch) => {
    try {
      const res = await listTypes();
      const rows = res.results
        .map(r => {
          const parts = r.url.split('/').filter(Boolean);
          const id = Number(parts[parts.length - 1]);
          if (!Number.isFinite(id)) return null;
          return { id, name: r.name };
        })
        .filter(Boolean) as { id: number; name: string }[];
      await upsertTypes(rows);
    } catch (e) {
      dispatch(setLastError('Failed to fetch types'));
    }
  };
}


