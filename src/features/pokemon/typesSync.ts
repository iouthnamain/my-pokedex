import { listTypes } from '@services/api/pokemon';
import { upsertTypes } from '@services/db/typeDao';
import { extractIdFromUrl } from '@utils/urlUtils';

type UISetters = {
  setLastError: (error: string | null) => void;
};

export async function syncTypes(uiSetters?: UISetters): Promise<void> {
  /** Requirement: List/Favorites - Categories fetched automatically from data (types) */
  try {
    const res = await listTypes();
    const rows = res.results
      .map(r => {
        const id = extractIdFromUrl(r.url);
        return id ? { id, name: r.name } : null;
      })
      .filter(Boolean) as { id: number; name: string }[];
    await upsertTypes(rows);
  } catch (e) {
    if (uiSetters) {
      uiSetters.setLastError('Failed to fetch types');
    }
  }
}


