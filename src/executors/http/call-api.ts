import axios from 'axios';
import { StepExecutor } from '../factory';
import { ExecutionContext } from '../../core/types';
import pino from 'pino';

const logger = pino({ name: 'call-api-executor' });

export class CallApiExecutor implements StepExecutor {
  async run(params: any, context: ExecutionContext): Promise<any> {
    const { url, method = 'GET', headers, body } = params;

    logger.info({ url, method }, 'Calling external API');

    try {
      const response = await axios({
        url,
        method,
        headers,
        data: body,
        timeout: 10000
      });

      return {
        status: response.status,
        data: response.data
      };
    } catch (error: any) {
      logger.error({ url, error: error.message }, 'API call failed');
      throw new Error(`API call failed: ${error.message}`);
    }
  }
}
