// Datos de prueba (historia H10.3). Ejecuta: npm run seed
// Genera exactamente 10.000 registros reproducibles repartidos entre las 5 tablas
// del modelo de transporte público usando generate_series de PostgreSQL.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const LINES_COUNT = 10;
const ROUTES_COUNT = 100;
const STOPS_COUNT = 200;
const ROUTE_STOPS_COUNT = 4_900;
const SCHEDULES_COUNT = 4_790;
const TOTAL = LINES_COUNT + ROUTES_COUNT + STOPS_COUNT + ROUTE_STOPS_COUNT + SCHEDULES_COUNT; // 10_000

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');

  await client.query(
    'TRUNCATE schedules, route_stops, routes, stops, lines RESTART IDENTITY CASCADE'
  );

  await client.query(
    `
    INSERT INTO lines (code, name, active, created_at)
    SELECT
      'L' || lpad(n::text, 3, '0'),
      'Linea ' || n,
      (n % 5) <> 0,
      now() - (n || ' hours')::interval
    FROM generate_series(1, $1::int) AS n
    `,
    [LINES_COUNT]
  );

  await client.query(
    `
    INSERT INTO routes (line_id, name, direction, fare_cents, created_at)
    SELECT
      ((n - 1) % $2::int) + 1,
      'Trayecto ' || n,
      CASE (n % 3)
        WHEN 0 THEN 'outbound'
        WHEN 1 THEN 'inbound'
        ELSE 'circular'
      END,
      (500 + (n % 10) * 100),
      now() - (n || ' minutes')::interval
    FROM generate_series(1, $1::int) AS n
    `,
    [ROUTES_COUNT, LINES_COUNT]
  );

  await client.query(
    `
    INSERT INTO stops (name, zone, latitude, longitude, created_at)
    SELECT
      'Parada ' || n,
      'Zona ' || (((n - 1) % 20) + 1),
      (10.35 + ((n % 30) * 0.005))::double precision,
      (-67.05 - ((n % 30) * 0.005))::double precision,
      now() - (n || ' minutes')::interval
    FROM generate_series(1, $1::int) AS n
    `,
    [STOPS_COUNT]
  );

  // 100 rutas x 49 paradas por ruta = 4.900 filas únicas (respeta PK y UNIQUE (route_id, stop_order))
  await client.query(
    `
    INSERT INTO route_stops (route_id, stop_id, stop_order, eta_minutes)
    SELECT
      r AS route_id,
      (((r * 7 + s * 13 - 1) % $2::int) + 1) AS stop_id,
      s AS stop_order,
      (s * 3) AS eta_minutes
    FROM generate_series(1, $1::int) AS r
    CROSS JOIN generate_series(1, 49) AS s
    `,
    [ROUTES_COUNT, STOPS_COUNT]
  );

  // 100 rutas x 47 horarios únicos (05:00 a 16:30) + 90 rutas x 1 horario extra ('holiday' 04:30) = 4.790 filas
  await client.query(
    `
    INSERT INTO schedules (route_id, departure_time, day_type, created_at)
    SELECT
      r AS route_id,
      (('05:00:00'::time + (((k - 1) * 15) || ' minutes')::interval)::time) AS departure_time,
      CASE (k % 3)
        WHEN 0 THEN 'weekday'
        WHEN 1 THEN 'saturday'
        ELSE 'sunday'
      END AS day_type,
      now() - ((((r - 1) * 47) + k) || ' minutes')::interval
    FROM generate_series(1, $1::int) AS r
    CROSS JOIN generate_series(1, 47) AS k

    UNION ALL

    SELECT
      r AS route_id,
      '04:30:00'::time AS departure_time,
      'holiday' AS day_type,
      now() - ((4700 + r) || ' minutes')::interval
    FROM generate_series(1, 90) AS r
    `,
    [ROUTES_COUNT]
  );

  await client.query('COMMIT');
  console.log(`Listo: ${TOTAL.toLocaleString('es-VE')} registros de prueba insertados en 5 tablas.`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}