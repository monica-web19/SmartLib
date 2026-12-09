import app from './app.js';
import { connectDB } from './src/config/db.js';
import { env, validateEnv } from './src/config/env.js';

const startServer = async () => {
  try {
    validateEnv();
    await connectDB();

    app.listen(env.port, () => {
      console.log(`SmartLib backend running in ${env.nodeEnv} mode on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start SmartLib server:', error.message);
    process.exit(1);
  }
};

startServer();
