import * as k8s from '@kubernetes/client-node';
import { StepExecutor } from '../factory';
import { ExecutionContext } from '../../core/types';
import pino from 'pino';

const logger = pino({ name: 'restart-pod-executor' });

export class RestartPodExecutor implements StepExecutor {
  async run(params: any, context: ExecutionContext): Promise<any> {
    const { namespace, selector } = params;
    
    logger.info({ namespace, selector }, 'Restarting pods in Kubernetes');

    // Blast Radius Warning: This action will terminate all pods matching the selector.
    // Ensure selector is specific enough to avoid collateral damage.

    const kc = new k8s.KubeConfig();
    try {
      kc.loadFromDefault();
    } catch (e) {
      logger.warn('Failed to load KubeConfig from default, using empty config for local/mock development');
    }

    const k8sApi = kc.makeApiClient(k8s.CoreV1Api);

    try {
      // In K8s, there is no direct "restart" for pods. 
      // We delete them and let the Deployment/ReplicaSet recreate them.
      // @ts-ignore
      const response = await k8sApi.deleteCollectionNamespacedPod(namespace, undefined, undefined, undefined, undefined, undefined, selector);

      return {
        message: `Deleted pods in namespace ${namespace} matching ${selector}`,
        details: response
      };
    } catch (error: any) {
      logger.error({ error: error.message }, 'K8s pod deletion failed');
      throw new Error(`K8s action failed: ${error.message}`);
    }
  }
}
