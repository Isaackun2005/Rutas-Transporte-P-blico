// Rutas HTTP REST de la entidad principal "lines" (historia H5.1).
import { Router } from 'express';
import { z } from 'zod';
import { LineInput } from './line.model.ts';
import type { LineRepository } from './line.repository.ts';

const IdParam = z.coerce.number().int().positive();

function isPgErrorWithCode(error: unknown, code: string): boolean {
    return (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code?: unknown }).code === code
    );
}

export function createLineRouter(lines: LineRepository): Router {
    const router = Router();

    router.get('/', async (_req, res) => {
        res.json(await lines.list());
    });

    router.get('/:id', async (req, res) => {
        const id = IdParam.parse(req.params.id);
        const line = await lines.findById(id);
        if (!line) {
            res.status(404).json({ error: 'Línea no encontrada' });
            return;
        }
        res.json(line);
    });

    router.post('/', async (req, res, next) => {
        try {
            const input = LineInput.parse(req.body);
            const created = await lines.create(input);
            res.status(201).json(created);
        } catch (error) {
            if (isPgErrorWithCode(error, '23505')) {
                res.status(409).json({ error: 'Ya existe una línea con ese código' });
                return;
            }
            next(error);
        }
    });

    router.put('/:id', async (req, res, next) => {
        try {
            const id = IdParam.parse(req.params.id);
            const input = LineInput.parse(req.body);
            const updated = await lines.update(id, input);
            if (!updated) {
                res.status(404).json({ error: 'Línea no encontrada' });
                return;
            }
            res.json(updated);
        } catch (error) {
            if (isPgErrorWithCode(error, '23505')) {
                res.status(409).json({ error: 'Ya existe una línea con ese código' });
                return;
            }
            next(error);
        }
    });

    router.delete('/:id', async (req, res) => {
        const id = IdParam.parse(req.params.id);
        const removed = await lines.remove(id);
        res.status(removed ? 204 : 404).end();
    });

    return router;
}