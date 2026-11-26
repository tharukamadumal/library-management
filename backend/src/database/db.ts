// DATABASE: one shared connection pool, reused by every service.
// A pool keeps connections open so each request doesn't need to reconnect.
import 'dotenv/config';
import { Pool, types } from 'pg';

// Return PostgreSQL DATE columns (OID 1082) as 'YYYY-MM-DD' strings without timezone conversion shifts.
types.setTypeParser(1082, (value: string) => value);

export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'library_management',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

// Prevent an unexpected idle client error from crashing the Node process.
pool.on('error', (err) => console.error('Idle database connection error:', err.message));

// Called once at startup to confirm PostgreSQL is reachable.
export async function verifyConnection(): Promise<void> {
  const result = await pool.query('SELECT NOW() AS now');
  console.log('Connected to PostgreSQL. Server time:', result.rows[0].now);
}
