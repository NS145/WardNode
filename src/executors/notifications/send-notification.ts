import { StepExecutor } from '../factory';
import { ExecutionContext } from '../../core/types';
import pino from 'pino';

const logger = pino({ name: 'notification-executor' });

export class NotificationExecutor implements StepExecutor {
  async run(params: any, context: ExecutionContext): Promise<any> {
    const { channel, target, message } = params;

    logger.info({ channel, target, message }, 'Sending notification');

    // In Phase 1, we log to console. Phase 2 will implement Slack/PagerDuty integrations.
    const summary = `[${channel.toUpperCase()}] To: ${target} | Message: ${message}`;
    console.log(`\n--- NOTIFICATION ---\n${summary}\n--------------------\n`);

    return {
      sent: true,
      channel,
      target,
      summary
    };
  }
}
