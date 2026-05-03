import axios from 'axios';
import { StepExecutor } from '../factory';
import { ExecutionContext } from '../../core/types';
import pino from 'pino';

const logger = pino({ name: 'check-health-executor' });

export class CheckHealthExecutor implements StepExecutor {
  async run(params: any, context: ExecutionContext): Promise<any> {
    const { endpoint, expect_status = 200, expect_body } = params;

    logger.info({ endpoint }, 'Performing health check');

    try {
      const response = await axios.get(endpoint, { timeout: 5000 });
      
      const statusMatch = response.status === expect_status;
      let bodyMatch = true;

      if (expect_body) {
        bodyMatch = JSON.stringify(response.data).includes(expect_body);
      }

      if (!statusMatch || !bodyMatch) {
        throw new Error(`Health check failed: status=${response.status}, body_match=${bodyMatch}`);
      }

      return {
        status: response.status,
        data: response.data,
        message: 'Health check passed'
      };
    } catch (error: any) {
      logger.error({ endpoint, error: error.message }, 'Health check request failed');
      throw new Error(`Health check failed: ${error.message}`);
    }
  }
}
