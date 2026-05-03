import { ExecutionContext } from '../core/types';

export interface StepExecutor {
  run(params: any, context: ExecutionContext): Promise<any>;
}

import { RestartPodExecutor } from './k8s/restart-pod';
import { CheckHealthExecutor } from './http/check-health';
import { CallApiExecutor } from './http/call-api';
import { NotificationExecutor } from './notifications/send-notification';

export class StepExecutorFactory {
  static getExecutor(action: string): StepExecutor {
    switch (action) {
      case 'restart_pod':
        return new RestartPodExecutor();
      case 'check_health':
        return new CheckHealthExecutor();
      case 'call_api':
        return new CallApiExecutor();
      case 'send_notification':
        return new NotificationExecutor();
      default:
        throw new Error(`Unknown action: ${action}`);
    }
  }
}
