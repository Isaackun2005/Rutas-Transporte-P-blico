// Repositorio de líneas: el único lugar donde se escribe SQL para la tabla lines.
import type { Pool } from '../shared/db.ts';
import type { Line, LineInput } from './line.model.ts';

type LineRow = {
    id: number;
    code: string;
    name: string;
    active: boolean;
    created_at: Date;
};

const COLUMNS = 'id, code, name, active, created_at';

function toLine(row: LineRow): Line {
    return {
        id: row.id,
        code: row.code,
        name: row.name,
        active: row.active,
        createdAt: row.created_at.toISOString(),
    };
}

export function createLineRepository(pool: Pool) {
    return {
        async list(): Promise<Line[]> {
            const { rows } = await pool.query<LineRow>(
                `SELECT ${COLUMNS} FROM lines ORDER BY id ASC LIMIT 100`
            );
            return rows.map(toLine);
        },

        async findById(id: number): Promise<Line | null> {
            const { rows } = await pool.query<LineRow>(
                `SELECT ${COLUMNS} FROM lines WHERE id = $1`,
                [id]
            );
            const row = rows[0];
            return row ? toLine(row) : null;
        },

        async create(input: LineInput): Promise<Line> {
            const { rows } = await pool.query<LineRow>(
                `INSERT INTO lines (code, name, active)
         VALUES ($1, $2, $3)
         RETURNING ${COLUMNS}`,
                [input.code, input.name, input.active]
            );
            return toLine(rows[0]!);
        },

        async update(id: number, input: LineInput): Promise<Line | null> {
            const { rows } = await pool.query<LineRow>(
                `UPDATE lines
         SET code = $2, name = $3, active = $4
         WHERE id = $1
         RETURNING ${COLUMNS}`,
                [id, input.code, input.name, input.active]
            );
            const row = rows[0];
            return row ? toLine(row) : null;
        },

        async remove(id: number): Promise<boolean> {
            const result = await pool.query('DELETE FROM lines WHERE id = $1', [id]);
            return (result.rowCount ?? 0) > 0;
        },
    };
}

export type LineRepository = ReturnType<typeof createLineRepository>;