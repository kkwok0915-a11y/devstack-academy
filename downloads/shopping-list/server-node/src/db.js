import pg from 'pg';

// The address and the password come from PGHOST, PGUSER, PGPASSWORD and PGDATABASE.
export const pool = new pg.Pool({ max: 10 });

// A lost connection is not the end: the pool opens a new one for the next query.
pool.on('error', (error) => console.error('Lost a connection to the database:', error.message));

export async function query(text, values) {
  const { rows } = await pool.query(text, values);
  return rows;
}
