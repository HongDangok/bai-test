import app from './app';
import { config } from './config';
import { initializeDatabase } from './database/connection';
import { initializeSchema } from './database/schema';

const startServer = async () => {
  try {
    // Initialize database connection
    await initializeDatabase();

    // Initialize database schema
    await initializeSchema();

    // Start server
    app.listen(config.server.port, () => {
      console.log(`✓ Server running on http://localhost:${config.server.port}`);
      console.log(`✓ API prefix: ${config.api.prefix}`);
    });
  } catch (error) {
    console.error('✗ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
