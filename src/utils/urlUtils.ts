/**
 * Extracts the ID from a Pokemon API URL.
 * The ID is the last numeric segment in the URL path.
 */
export function extractIdFromUrl(url: string): number | null {
  const parts = url.split('/').filter(Boolean);
  const id = Number(parts[parts.length - 1]);
  return Number.isFinite(id) ? id : null;
}

