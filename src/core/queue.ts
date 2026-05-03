import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { Runbook } from './types';
import pino from 'pino';
import { ExecutionEngine } from './engine';

const logger = pino({ name: 'queue-manager' });
const connection = new IORedis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  maxRetriesPerRequest: null,
});

export class QueueManager {
  private static runbookQueue = new Queue('runbook-execution', { connection });

  static async enqueueRunbook(runbook: Runbook, triggerData: any) {
    const jobId = `${runbook.metadata.name}-${Date.now()}`;
    logger.info({ jobId, runbook: runbook.metadata.name }, 'Enqueuing runbook execution');
    
    await this.runbookQueue.add(runbook.metadata.name, {
      runbook,
      triggerData
    }, {
      jobId,
      removeOnComplete: true,
      removeOnFail: false
    });
  }

  static startWorker() {
    const worker = new Worker('runbook-execution', async (job: Job) => {
      const { runbook, triggerData } = job.data;
      logger.info({ jobId: job.id, runbook: runbook.metadata.name }, 'Starting runbook execution');
      
      const engine = new ExecutionEngine(runbook, triggerData);
      await engine.execute();
    }, { connection, concurrency: 10 });

    worker.on('completed', (job) => {
      logger.info({ jobId: job.id }, 'Runbook execution completed successfully');
    });

    worker.on('failed', (job, err) => {
      logger.error({ jobId: job?.id, error: err.message }, 'Runbook execution failed');
    });

    logger.info('Runbook execution worker started');
  }
}
