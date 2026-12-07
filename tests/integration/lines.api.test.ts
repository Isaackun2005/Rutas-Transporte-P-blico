// Prueba de integración: API /api/lines contra PostgreSQL real.
// Requisito: la base de datos debe estar corriendo (docker compose up -d).
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
    process.loadEnvFile('.env');
} catch {
    // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

beforeEach(async () => {
    await pool.query('TRUNCATE lines RESTART IDENTITY CASCADE');
});

afterAll(async () => {
    await pool.end();
});

describe('API /api/lines', () => {
    it('GET /api/health responde ok', async () => {
        const res = await request(app).get('/api/health');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ status: 'ok' });
    });

    it('crea una línea y la devuelve en la lista', async () => {
        const created = await request(app)
            .post('/api/lines')
            .send({ code: 'L001', name: 'Línea Centro', active: true });

        expect(created.status).toBe(201);
        expect(created.body).toMatchObject({
            id: 1,
            code: 'L001',
            name: 'Línea Centro',
            active: true,
        });

        const list = await request(app).get('/api/lines');
        expect(list.status).toBe(200);
        expect(list.body).toHaveLength(1);
    });

    it('rechaza datos inválidos con 400', async () => {
        const res = await request(app)
            .post('/api/lines')
            .send({ code: '', name: '', active: true });

        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Datos no válidos');
    });

    it('edita una línea existente', async () => {
        await request(app)
            .post('/api/lines')
            .send({ code: 'L002', name: 'Original', active: true });

        const res = await request(app)
            .put('/api/lines/1')
            .send({ code: 'L002', name: 'Editada', active: false });

        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({
            code: 'L002',
            name: 'Editada',
            active: false,
        });
    });

    it('elimina una línea y luego responde 404', async () => {
        await request(app)
            .post('/api/lines')
            .send({ code: 'L003', name: 'Temporal', active: true });

        const deleted = await request(app).delete('/api/lines/1');
        expect(deleted.status).toBe(204);

        const notFound = await request(app).get('/api/lines/1');
        expect(notFound.status).toBe(404);
    });

    it('no permite inyección SQL en el nombre: se guarda como texto', async () => {
        const malicious = "x'); DROP TABLE lines; --";
        const res = await request(app)
            .post('/api/lines')
            .send({ code: 'L999', name: malicious, active: true });

        expect(res.status).toBe(201);
        expect(res.body.name).toBe(malicious);

        const list = await request(app).get('/api/lines');
        expect(list.body).toHaveLength(1);
    });
});