import pool from './db.js';
import fs from 'fs';
import path from 'path';

async function init() {
  try {
    const __dirname = path.resolve();
    const sql = fs.readFileSync(path.join(__dirname, 'src/config/schema.sql'), 'utf8');
    await pool.query(sql);
    console.log('Database schema initialized successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error initializing database:', err);
    process.exit(1);
  }
}

init();
