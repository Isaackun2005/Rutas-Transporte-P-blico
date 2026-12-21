// Pruebas de ordenamiento y búsqueda.
// Las marcadas con `it.todo` son tuyas: cuando implementes el algoritmo, cambia
// `it.todo('…')` por `it('…', () => { … })` y escribe la prueba.
import { describe, expect, it } from 'vitest';
import {
  bubbleSort,
  mergeSort,
  quickSort,
} from '../../src/shared/algorithms/sort.js';
import { binarySearch } from '../../src/shared/algorithms/search.js';

const byNumber = (a: number, b: number) => a - b;

describe('bubbleSort (ejemplo resuelto)', () => {
  it('ordena números de menor a mayor', () => {
    expect(bubbleSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('no modifica el arreglo original', () => {
    const original = [3, 1, 2];
    bubbleSort(original, byNumber);
    expect(original).toEqual([3, 1, 2]);
  });

  it('maneja arreglos vacíos, de un elemento y con repetidos', () => {
    expect(bubbleSort([], byNumber)).toEqual([]);
    expect(bubbleSort([7], byNumber)).toEqual([7]);
    expect(bubbleSort([2, 1, 2, 1], byNumber)).toEqual([1, 1, 2, 2]);
  });

  it('ordena objetos por cualquier criterio', () => {
    const people = [{ name: 'Ana', age: 30 }, { name: 'Luis', age: 21 }];
    expect(bubbleSort(people, (a, b) => a.age - b.age).map((p) => p.name)).toEqual(['Luis', 'Ana']);
  });
});

describe('mergeSort (H4.1)', () => {
  it('ordena números de menor a mayor', () => {
    expect(mergeSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('es estable: los elementos iguales conservan su orden original', () => {
    const items = [
      { id: 'a', key: 1 },
      { id: 'b', key: 1 },
      { id: 'c', key: 0 },
    ];
    const sorted = mergeSort(items, (x, y) => x.key - y.key);
    expect(sorted.map((x) => x.id)).toEqual(['c', 'a', 'b']);
  });

  it('da el mismo resultado que Array.prototype.sort con 10.000 números al azar', () => {
    const data = Array.from({ length: 10_000 }, (_, i) => ((i * 7919) % 10_000) - 5_000);
    const expected = [...data].sort(byNumber);
    expect(mergeSort(data, byNumber)).toEqual(expected);
  });
});

describe('quickSort (H4.1)', () => {
  it('ordena números de menor a mayor', () => {
    expect(quickSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('no se degrada con un arreglo ya ordenado de 10.000 elementos', () => {
    const sortedInput = Array.from({ length: 10_000 }, (_, i) => i);
    const result = quickSort(sortedInput, byNumber);
    expect(result[0]).toBe(0);
    expect(result[9_999]).toBe(9_999);
    expect(result.length).toBe(10_000);
  });
});

describe('binarySearch (H4.2)', () => {
  it('encuentra el índice de un elemento existente', () => {
    expect(binarySearch([10, 20, 30, 40, 50], 40, byNumber)).toBe(3);
  });

  it('devuelve -1 si el elemento no está', () => {
    expect(binarySearch([10, 20, 30, 40, 50], 99, byNumber)).toBe(-1);
  });
});