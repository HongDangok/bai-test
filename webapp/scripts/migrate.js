const { initializeSchema } = require('../src/database/schema');
const { pool } = require('../src/database/connection');

async function migrate() {
  try {
    console.log('Starting database migration...');
    await pool.query('SELECT 1'); // Test connection
    await initializeSchema();
    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
