// Historia H4.2 · Búsqueda binaria. Escríbela a mano.
// Requisito: el arreglo debe estar ORDENADO con la misma función de comparación.
// Devuelve el índice del elemento o -1 si no está. Debe ser O(log n).
import type { Compare } from './sort.ts';

export function binarySearch<T>(
  sorted: readonly T[],
  target: T,
  compare: Compare<T>,
): number {
  let left = 0;
  let right = sorted.length - 1;

  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    const cmp = compare(sorted[mid], target);

    if (cmp === 0) return mid;
    if (cmp < 0) left = mid + 1;
    else right = mid - 1;
  }

  return -1;
}
