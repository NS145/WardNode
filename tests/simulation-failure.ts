import { ExecutionEngine } from '../src/core/engine';
import { RunbookLoader } from '../src/core/loader';
import path from 'path';

async function runSimulation() {
  console.log('\n=============================================');
  console.log('      WARDNODE SIMULATION: SCALING ON FAILURE');
  console.log('=============================================\n');

  // 1. Load an example runbook
  const runbookPath = path.join(__dirname, '../examples/high-memory-restart.yaml');
  const runbook = RunbookLoader.loadFromFile(runbookPath) as any;
  console.log(`[1/3] 📖 Loaded Runbook: ${runbook.metadata.name}`);

  // 2. Set it to dry-run mode
  if (runbook.safety) {
    runbook.safety.dry_run = true;
  }

  // 3. Define a mock alert
  const mockAlert = {
    labels: { alertname: 'HighMemoryUsage', service: 'api-gateway' }
  };
  console.log(`[2/3] 🚨 Incoming Alert: ${mockAlert.labels.alertname}`);

  // 4. PREPARE THE SIMULATION: Force a failure in the first step's health check
  console.log(`[3/3] 🧪 Scenario: Health check will FAIL to trigger scaling logic`);

  const engine = new ExecutionEngine(runbook, mockAlert);

  // Override executeStep to simulate a failure for 'health-check'
  const originalExecuteStep = (engine as any).executeStep;
  (engine as any).executeStep = async function(step: any) {
    if (step.id === 'health-check') {
        console.log(`[SIM] 🧪 Simulating FAILURE for step: ${step.id}`);
        return {
            id: step.id,
            status: 'failed',
            error: 'Health check returned 503 Service Unavailable',
            durationMs: 150
        };
    }
    return originalExecuteStep.call(this, step);
  };

  // Override persistLogs
  (engine as any).persistLogs = async function() {
      console.log(`\n[SIM] ✅ Execution trace completed. Status: ${this.context.status}`);
      console.log(`[SIM] 📊 Steps Summary:`);
      Object.entries(this.context.steps).forEach(([id, res]: any) => {
          const statusIcon = res.status === 'success' ? '✅' : (res.status === 'failed' ? '❌' : '⏭️');
          console.log(`      ${statusIcon} ${id}: ${res.status} ${res.error ? `(${res.error})` : ''}`);
      });
  };

  console.log('\n--- STARTING EXECUTION ENGINE ---\n');
  await engine.execute();

  console.log('\n=============================================');
  console.log('      SIMULATION COMPLETED SUCCESSFULLY');
  console.log('=============================================\n');
  process.exit(0);
}

runSimulation().catch(err => {
  console.error('\n❌ Simulation failed:', err);
  process.exit(1);
});
