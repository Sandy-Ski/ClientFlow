
import app from './src/app.js';
import { env } from './src/config/env.js';
import { ensureInitialAdmin } from './src/services/auth.service.js';
import { testDatabaseConnection } from './src/config/database.js';

const startServer = async () => {
  try {
    // Verify MySQL connection
    await testDatabaseConnection();

    // Create initial admin account
    await ensureInitialAdmin();

    // Start Express server
    app.listen(env.PORT, '0.0.0.0', () => {
      console.log(
        `ClientFlow server running on port ${env.PORT} [${env.NODE_ENV}]`
      );
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
