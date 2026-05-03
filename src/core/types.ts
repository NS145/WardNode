export interface Runbook {
  apiVersion: string;
  kind: string;
  metadata: {
    name: string;
    namespace: string;
    owner?: string;
    approved_by?: string;
    tags?: string[];
  };
  trigger: {
    source: 'alertmanager' | 'pagerduty' | 'http' | 'cron';
    match: Record<string, string>;
  };
  safety?: {
    safe_window?: string;
    cooldown?: string;
    max_runs_per_hour?: number;
    dry_run?: boolean;
    mutex_key?: string;
  };
  steps: Step[];
  escalate?: {
    after_step_failures?: number;
    notify?: Array<{
      channel: 'slack' | 'pagerduty';
      target: string;
      policy?: string;
    }>;
    message?: string;
  };
}

export interface Step {
  id: string;
  action: 'restart_pod' | 'scale_deployment' | 'run_script' | 'call_api' | 'check_health' | 'rollback_deploy' | 'send_notification' | 'query_db';
  params: Record<string, any>;
  timeout?: string;
  retry?: {
    attempts: number;
    backoff: string;
  };
  on_failure?: 'stop' | 'continue' | 'rollback';
  condition?: string;
  depends_on?: string;
}

export interface ExecutionContext {
  runbookId: string;
  triggerData: any;
  steps: Record<string, StepResult>;
  startTime: Date;
  status: 'running' | 'completed' | 'failed' | 'escalated';
}

export interface StepResult {
  id: string;
  status: 'success' | 'failed' | 'skipped';
  output?: any;
  error?: string;
  durationMs: number;
}
