// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.js';
import { Queue } from '../../src/shared/structures/queue.js';
import { HashTable } from '../../src/shared/structures/hash-table.js';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();
    list.append('Parada B');
    list.prepend('Parada A');
    list.append('Parada C');

    expect(list.toArray()).toEqual(['Parada A', 'Parada B', 'Parada C']);
    expect(list.size).toBe(3);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<number>();
    list.append(10);
    list.append(20);
    list.append(30);
    list.append(40);

    expect(list.removeAt(1)).toBe(20);
    expect(list.toArray()).toEqual([10, 30, 40]);
    expect(list.size).toBe(3);

    expect(list.removeAt(0)).toBe(10);
    expect(list.removeAt(1)).toBe(40);
    expect(list.toArray()).toEqual([30]);
    expect(list.removeAt(99)).toBeUndefined();
  });

  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<string>();
    expect(list.toArray()).toEqual([]);

    list.prepend('Inicio');
    list.append('Fin');
    expect(list.toArray()).toEqual(['Inicio', 'Fin']);
  });
});

describe('Queue (H3.3)', () => {
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    const queue = new Queue<string>();
    queue.enqueue('Turno 1');
    queue.enqueue('Turno 2');
    queue.enqueue('Turno 3');

    expect(queue.peek()).toBe('Turno 1');
    expect(queue.size).toBe(3);

    expect(queue.dequeue()).toBe('Turno 1');
    expect(queue.dequeue()).toBe('Turno 2');
    expect(queue.dequeue()).toBe('Turno 3');
    expect(queue.dequeue()).toBeUndefined();
    expect(queue.size).toBe(0);
  });

  it('dequeue es O(1) con 100.000 elementos', () => {
    const queue = new Queue<number>();
    const total = 100_000;

    for (let i = 0; i < total; i++) {
      queue.enqueue(i);
    }

    const start = performance.now();
    for (let i = 0; i < total; i++) {
      expect(queue.dequeue()).toBe(i);
    }
    const elapsedMs = performance.now() - start;

    expect(queue.size).toBe(0);
    expect(elapsedMs).toBeLessThan(4000);
  });
});

describe('HashTable (H3.4)', () => {
  it('set y get guardan y recuperan por clave', () => {
    const table = new HashTable<string>();
    table.set('L1', 'Propatria - Palo Verde');
    table.set('L2', 'El Silencio - Zoológico');

    expect(table.get('L1')).toBe('Propatria - Palo Verde');
    expect(table.get('L2')).toBe('El Silencio - Zoológico');
    expect(table.has('L1')).toBe(true);
    expect(table.size).toBe(2);

    table.set('L1', 'Actualizada');
    expect(table.get('L1')).toBe('Actualizada');
    expect(table.size).toBe(2);
  });

  it('resuelve colisiones sin perder datos', () => {
    const table = new HashTable<string>(2);
    table.set('a', 'valor-a');
    table.set('b', 'valor-b');
    table.set('c', 'valor-c');
    table.set('d', 'valor-d');

    expect(table.get('a')).toBe('valor-a');
    expect(table.get('b')).toBe('valor-b');
    expect(table.get('c')).toBe('valor-c');
    expect(table.get('d')).toBe('valor-d');
    expect(table.delete('b')).toBe(true);
    expect(table.get('b')).toBeUndefined();
    expect(table.get('c')).toBe('valor-c');
  });

  it('crece (rehash) al superar el factor de carga', () => {
    const table = new HashTable<number>(4);
    for (let i = 0; i < 20; i++) {
      table.set(`clave-${i}`, i * 10);
    }

    expect(table.size).toBe(20);
    for (let i = 0; i < 20; i++) {
      expect(table.get(`clave-${i}`)).toBe(i * 10);
    }
  });

  it('busca en tiempo constante promedio con 10.000 claves', () => {
    const table = new HashTable<number>();
    const total = 10_000;

    for (let i = 0; i < total; i++) {
      table.set(`ruta-${i}`, i);
    }

    const start = performance.now();
    for (let i = 0; i < total; i++) {
      expect(table.get(`ruta-${i}`)).toBe(i);
    }
    const elapsedMs = performance.now() - start;

    expect(table.size).toBe(total);
    expect(elapsedMs).toBeLessThan(2000);
  });
});
