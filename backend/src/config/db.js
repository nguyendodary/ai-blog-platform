import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

function looksLikePlaceholder(url) {
  if (typeof url !== 'string') return true;
  const s = url.trim();
  if (!s) return true;
  return (
    s.includes('user:password@host/dbname') ||
    s.includes('@host/') ||
    s.includes('host/dbname') ||
    s.includes('...') ||
    s.toLowerCase().includes('your_')
  );
}

export const dbEnabled = !looksLikePlaceholder(process.env.DATABASE_URL);

// PostgreSQL connection pool (Neon-compatible with SSL)
const pool = dbEnabled ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
}) : null;

if (pool) {
  pool.on('error', (err) => {
    console.error('Unexpected DB pool error:', err);
  });
} else {
  console.warn('DATABASE_URL is not configured; DB-backed endpoints will return 503.');
}

export default pool;
