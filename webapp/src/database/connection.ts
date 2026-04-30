import { Pool, PoolClient } from 'pg';
import { config } from '../config';

const pool = new Pool({
  host: config.database.host,
  port: config.database.port,
  user: config.database.user,
  password: config.database.password,
  database: config.database.database,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

export const getConnection = async (): Promise<PoolClient> => {
  return pool.connect();
};

export const query = (text: string, params?: any[]) => {
  return pool.query(text, params);
};

export const initializeDatabase = async () => {
  try {
    const client = await getConnection();
    console.log('✓ Connected to PostgreSQL');
    client.release();
  } catch (error) {
    console.error('✗ Failed to connect to database:', error);
    throw error;
  }
};

export const closePool = async () => {
  await pool.end();
};

export default pool;
