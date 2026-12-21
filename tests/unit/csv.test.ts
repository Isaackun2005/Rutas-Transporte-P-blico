import { describe, expect, it } from 'vitest';
import { exportLinesToCsv, parseLinesFromCsv } from '../../src/lines/line.csv.js';

describe('CSV de líneas (H5.3)', () => {
    it('exporta e importa respetando comas y comillas', () => {
        const csv = exportLinesToCsv([
            {
                id: 1,
                code: 'L-01',
                name: 'El Junquito, Centro',
                active: true,
                createdAt: '2026-12-21T00:00:00.000Z',
            },
            {
                id: 2,
                code: 'L-02',
                name: 'Ruta "Rápida"',
                active: false,
                createdAt: '2026-12-21T00:00:00.000Z',
            },
        ]);

        const imported = parseLinesFromCsv(csv);
        expect(imported).toEqual([
            { code: 'L-01', name: 'El Junquito, Centro', active: true },
            { code: 'L-02', name: 'Ruta "Rápida"', active: false },
        ]);
    });

    it('lanza error si el encabezado es inválido', () => {
        expect(() => parseLinesFromCsv('foo,bar\n1,2')).toThrow();
    });
});