import { env, validateEnv } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

async function startServer() {
  try {
    validateEnv();
    await connectDB();
    console.log('Connected to MongoDB Atlas (sb_database)');

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`SB (SchoolBridge) API server running on port ${env.port} [${env.nodeEnv}]`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
