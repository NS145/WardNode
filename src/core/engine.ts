import { Runbook, ExecutionContext, Step, StepResult } from './types';
import { StepExecutorFactory } from '../executors/factory';
import pino from 'pino';
import { v4 as uuidv4 } from 'uuid';
import { ExecutionLog } from '../models/execution-log';

const logger = pino({ name: 'execution-engine' });

export class ExecutionEngine {
  private context: ExecutionContext;

  constructor(private runbook: Runbook, triggerData: any) {
    this.context = {
      runbookId: runbook.metadata.name,
      triggerData,
      steps: {},
      startTime: new Date(),
      status: 'running'
    };
  }

  async execute() {
    logger.info({ runbook: this.runbook.metadata.name }, 'Starting execution engine');
    
    try {
      for (const step of this.runbook.steps) {
        if (!this.shouldExecuteStep(step)) {
          logger.info({ stepId: step.id }, 'Skipping step based on condition or dependencies');
          this.context.steps[step.id] = { id: step.id, status: 'skipped', durationMs: 0 };
          continue;
        }

        const result = await this.executeStep(step);
        this.context.steps[step.id] = result;

        if (result.status === 'failed' && step.on_failure !== 'continue') {
          this.context.status = 'failed';
          break;
        }
      }

      if (this.context.status === 'running') {
        this.context.status = 'completed';
      }
    } catch (error: any) {
      this.context.status = 'failed';
      logger.error({ error: error.message }, 'Engine execution error');
    } finally {
      await this.persistLogs();
    }
  }

  private shouldExecuteStep(step: Step): boolean {
    // Check dependencies
    if (step.depends_on) {
      const depResult = this.context.steps[step.depends_on];
      if (!depResult || depResult.status !== 'success') {
        return false;
      }
    }

    // Check conditions (Simple eval-like logic for now)
    // TODO: Implement a safer condition evaluator
    if (step.condition) {
      try {
        // Example condition: "steps.health-check.status == failed"
        const conditionFunc = new Function('steps', 'trigger', `return ${step.condition}`);
        return conditionFunc(this.context.steps, this.context.triggerData);
      } catch (err) {
        logger.error({ stepId: step.id, condition: step.condition }, 'Failed to evaluate condition');
        return false;
      }
    }

    return true;
  }

  private async executeStep(step: Step): Promise<StepResult> {
    const startTime = Date.now();
    const isDryRun = this.runbook.safety?.dry_run || false;

    logger.info({ stepId: step.id, action: step.action, isDryRun }, 'Executing step');

    if (isDryRun) {
      return {
        id: step.id,
        status: 'success',
        output: { dry_run: true, message: 'Simulated execution' },
        durationMs: Date.now() - startTime
      };
    }

    try {
      const executor = StepExecutorFactory.getExecutor(step.action);
      const output = await executor.run(step.params, this.context);
      
      return {
        id: step.id,
        status: 'success',
        output,
        durationMs: Date.now() - startTime
      };
    } catch (error: any) {
      logger.error({ stepId: step.id, error: error.message }, 'Step failed');
      return {
        id: step.id,
        status: 'failed',
        error: error.message,
        durationMs: Date.now() - startTime
      };
    }
  }

  private async persistLogs() {
    try {
      await ExecutionLog.create({
        ...this.context,
        endTime: new Date(),
        runbookName: this.runbook.metadata.name,
        namespace: this.runbook.metadata.namespace
      });
      logger.info('Execution logs persisted to MongoDB');
    } catch (error: any) {
      logger.error({ error: error.message }, 'Failed to persist execution logs');
    }
  }
}
