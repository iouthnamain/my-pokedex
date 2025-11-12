/**
 * Creates a stable string representation of an array for use in dependency arrays.
 */
export function arraySignature<T>(arr: T[]): string {
  if (arr.length === 0) return '';
  return arr.slice().sort().join(',');
}




