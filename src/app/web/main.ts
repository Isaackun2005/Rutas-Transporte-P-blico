// Punto de entrada del frontend.
// Cada funcionalidad monta su vista desde su propia carpeta (por ejemplo, src/lines/).
import { Stack } from '../../shared/structures/stack.js';

type TaskItem = { id: number; title: string };

const form = document.querySelector<HTMLFormElement>('#task-form');
const input = document.querySelector<HTMLInputElement>('#task-title');
const listEl = document.querySelector<HTMLUListElement>('#task-list');
const countEl = document.querySelector<HTMLElement>('#task-count');
const emptyEl = document.querySelector<HTMLElement>('#empty-state');
const undoBtn = document.querySelector<HTMLButtonElement>('#undo-btn');
const redoBtn = document.querySelector<HTMLButtonElement>('#redo-btn');
const statusEl = document.querySelector<HTMLElement>('#history-status');

const undoStack = new Stack<TaskItem[]>();
const redoStack = new Stack<TaskItem[]>();

let items: TaskItem[] = [];
let nextId = 1;

function cloneItems(source: TaskItem[]): TaskItem[] {
    return source.map((item) => ({ ...item }));
}

function updateHistoryControls(): void {
    if (undoBtn) undoBtn.disabled = undoStack.isEmpty();
    if (redoBtn) redoBtn.disabled = redoStack.isEmpty();
    if (statusEl) {
        statusEl.textContent = `Historial: ${undoStack.size} deshacer / ${redoStack.size} rehacer`;
    }
}

function render(): void {
    if (listEl) {
        listEl.innerHTML = '';
        for (const item of items) {
            const li = document.createElement('li');
            li.textContent = item.title;
            listEl.appendChild(li);
        }
    }
    if (countEl) countEl.textContent = String(items.length);
    if (emptyEl) emptyEl.hidden = items.length > 0;
    updateHistoryControls();
}

function commitChange(nextItems: TaskItem[]): void {
    undoStack.push(cloneItems(items));
    redoStack.clear();
    items = nextItems;
    render();
}

function undo(): void {
    const previous = undoStack.pop();
    if (!previous) return;
    redoStack.push(cloneItems(items));
    items = previous;
    render();
}

function redo(): void {
    const next = redoStack.pop();
    if (!next) return;
    undoStack.push(cloneItems(items));
    items = next;
    render();
}

form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = input?.value.trim() ?? '';
    if (!title) return;
    commitChange([...items, { id: nextId++, title }]);
    if (input) {
        input.value = '';
        input.focus();
    }
});

undoBtn?.addEventListener('click', undo);
redoBtn?.addEventListener('click', redo);

document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const mod = event.ctrlKey || event.metaKey;
    if (!mod) return;

    if (key === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
    } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
        event.preventDefault();
        redo();
    }
});

render();