import express from 'express';
import { RunbookLoader } from '../core/loader';
import { Runbook } from '../core/types';
import { TriggerMatcher } from './matcher';
import { QueueManager } from '../core/queue';
import pino from 'pino';

const logger = pino({ name: 'webhook-server' });

export class WebhookServer {
  private app = express();
  private runbooks: Runbook[] = [];

  constructor(private port: number, runbookDir: string) {
    this.runbooks = RunbookLoader.loadDirectory(runbookDir);
    this.app.use(express.json());
    this.setupRoutes();
  }

  private setupRoutes() {
    this.app.post('/webhooks/alertmanager', async (req, res) => {
      logger.info({ body: req.body }, 'Received Alertmanager webhook');
      
      const alerts = req.body.alerts || [];
      for (const alert of alerts) {
        const matchedRunbook = TriggerMatcher.match(alert.labels, this.runbooks);
        if (matchedRunbook) {
          logger.info({ runbook: matchedRunbook.metadata.name, alert: alert.labels.alertname }, 'Matched runbook for alert');
          await QueueManager.enqueueRunbook(matchedRunbook, alert);
        } else {
          logger.warn({ alert: alert.labels.alertname }, 'No matching runbook found for alert');
        }
      }

      res.status(200).send({ status: 'processed' });
    });

    this.app.get('/health', (req, res) => res.send({ status: 'ok' }));
  }

  public start() {
    this.app.listen(this.port, () => {
      logger.info(`Webhook server listening on port ${this.port}`);
    });
  }
}
