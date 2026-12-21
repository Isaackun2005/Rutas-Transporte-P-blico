// Historia H3.3 · Cola (FIFO) o cola de prioridad. Escríbela a mano.
// Úsala para procesar trabajo en orden: pedidos, turnos, notificaciones.
//
// Reto: que `dequeue` sea O(1). Pista: un arreglo con `shift()` NO es O(1).
// Si tu producto necesita prioridad, implementa un montículo (heap) binario.

type QueueNode<T> = {
  value: T;
  next: QueueNode<T> | null;
};

export class Queue<T> {
  private head: QueueNode<T> | null = null;
  private tail: QueueNode<T> | null = null;
  private length = 0;

  enqueue(value: T): void {
    const node: QueueNode<T> = { value, next: null };

    if (!this.tail) {
      this.head = node;
      this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }

    this.length++;
  }

  dequeue(): T | undefined {
    if (!this.head) {
      return undefined;
    }

    const current = this.head;
    this.head = current.next;

    if (!this.head) {
      this.tail = null;
    }

    this.length--;
    return current.value;
  }

  peek(): T | undefined {
    return this.head?.value;
  }

  get size(): number {
    return this.length;
  }
}
