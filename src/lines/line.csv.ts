import { LineInput, type Line } from './line.model.js';

const CSV_HEADER = 'code,name,active';

function escapeCsvField(value: string | boolean): string {
    const str = String(value);
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

function splitCsvLine(line: string): string[] {
    const fields: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
        const ch = line[i]!;
        if (inQuotes) {
            if (ch === '"') {
                if (line[i + 1] === '"') {
                    current += '"';
                    i += 1;
                } else {
                    inQuotes = false;
                }
            } else {
                current += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === ',') {
            fields.push(current);
            current = '';
        } else {
            current += ch;
        }
    }

    if (inQuotes) {
        throw new Error('CSV inválido: comillas sin cerrar');
    }

    fields.push(current);
    return fields;
}

export function exportLinesToCsv(lines: readonly Line[]): string {
    const rows = lines.map((line) =>
        [
            escapeCsvField(line.code),
            escapeCsvField(line.name),
            escapeCsvField(line.active),
        ].join(','),
    );
    return [CSV_HEADER, ...rows].join('\n');
}

function parseBooleanField(raw: string): boolean {
    const normalized = raw.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;
    throw new Error(`Valor booleano inválido en CSV: "${raw}"`);
}

export function parseLinesFromCsv(csvText: string): LineInput[] {
    const normalizedText = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    if (!normalizedText) {
        return [];
    }

    const lines = normalizedText.split('\n');
    const header = splitCsvLine(lines[0]!).map((h) => h.trim().toLowerCase());
    if (header[0] !== 'code' || header[1] !== 'name') {
        throw new Error('Encabezado CSV inválido: se esperan columnas code,name[,active]');
    }

    const result: LineInput[] = [];
    for (let i = 1; i < lines.length; i += 1) {
        const rawLine = lines[i]!;
        if (!rawLine.trim()) continue;
        const cols = splitCsvLine(rawLine);
        const active = cols[2] !== undefined && cols[2].trim() !== '' ? parseBooleanField(cols[2]) : true;

        const parsed = LineInput.safeParse({
            code: cols[0] ?? '',
            name: cols[1] ?? '',
            active,
        });
        if (!parsed.success) {
            throw new Error(`Fila ${i + 1} inválida en CSV: ${parsed.error.issues[0]?.message ?? 'error'}`);
        }
        result.push(parsed.data);
    }

    return result;
}