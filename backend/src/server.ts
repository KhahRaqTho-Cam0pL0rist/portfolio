import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/database.js';
import { logger } from './config/logger.js';
import { bootstrapOwnerIfEmpty } from './config/bootstrap-owner.js';

const app = createApp();

await bootstrapOwnerIfEmpty();

const server = app.listen(env.PORT, () => {
  logger.info('Portfolio API server started', {
    port: env.PORT,
    env: env.NODE_ENV,
    apiPrefix: env.API_PREFIX,
    storageProvider: env.MEDIA_STORAGE_PROVIDER,
  });
});

async function shutdown(signal: string) {
  logger.info('Shutting down server', { signal });
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
