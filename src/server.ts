import app from './app';
import { env } from './config/env';
import { db } from './config/db';

async function startServer(): Promise<void> {
  try {
    await db.raw('SELECT 1');
    console.log('✅ Database connected');

    app.listen(env.port, () => {
      console.log(`🚀 Server running on http://localhost:${env.port}`);
      console.log(`   Environment: ${env.nodeEnv}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Closing DB connections...');
  await db.destroy();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received. Closing DB connections...');
  await db.destroy();
  process.exit(0);
});
