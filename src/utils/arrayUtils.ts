/**
 * Creates a stable string representation of an array for use in dependency arrays.
 * More efficient than JSON.stringify and handles edge cases better.
 */
export function arraySignature<T>(arr: T[]): string {
  if (arr.length === 0) return '';
  return arr.slice().sort().join(',');
}

/**
 * Compares two arrays for equality by their values (order-independent for typeIds).
 */
export function arraysEqual<T>(a: T[], b: T[]): boolean {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((val, idx) => val === sortedB[idx]);
}

