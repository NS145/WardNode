import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { WebhookServer } from './triggers/webhook-server';
import { QueueManager } from './core/queue';
import pino from 'pino';

dotenv.config();
const logger = pino({ name: 'runforge-main' });

async function bootstrap() {
  try {
    // 1. Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/wardnode';
    await mongoose.connect(mongoUri);
    logger.info('Connected to MongoDB');

    // 2. Initialize Queue Worker
    QueueManager.startWorker();

    // 3. Start Webhook Server
    const port = parseInt(process.env.PORT || '3000');
    const runbookDir = path.join(__dirname, '../examples');
    const server = new WebhookServer(port, runbookDir);
    server.start();

    logger.info('WardNode is ready to heal');
  } catch (error: any) {
    logger.error({ error: error.message }, 'Failed to start WardNode');
    process.exit(1);
  }
}

bootstrap();
