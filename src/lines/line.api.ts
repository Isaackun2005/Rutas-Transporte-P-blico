// Llamadas del frontend a la API de líneas compartiendo tipos desde line.model.ts.
import { request } from '../shared/http-client.ts';
import type { Line, LineInput } from './line.model.ts';

export const lineApi = {
    list: () => request<Line[]>('/lines'),
    getById: (id: number) => request<Line>(`/lines/${id}`),
    create: (input: LineInput) =>
        request<Line>('/lines', { method: 'POST', body: JSON.stringify(input) }),
    update: (id: number, input: LineInput) =>
        request<Line>(`/lines/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
    remove: (id: number) => request<void>(`/lines/${id}`, { method: 'DELETE' }),
};