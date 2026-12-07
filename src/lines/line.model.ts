// Modelo de la funcionalidad "lines": tipos y validaciones con Zod (historia H5.1).
import { z } from 'zod';

/** Lo que el cliente envía para crear o editar una línea de transporte. */
export const LineInput = z.object({
    code: z.string().trim().min(1, 'El código es obligatorio').max(20),
    name: z.string().trim().min(1, 'El nombre de la línea es obligatorio').max(120),
    active: z.boolean().default(true),
});

export type LineInput = z.infer<typeof LineInput>;

/** Lo que la API devuelve al cliente. */
export type Line = {
    id: number;
    code: string;
    name: string;
    active: boolean;
    createdAt: string;
};