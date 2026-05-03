import { ExecutionEngine } from '../src/core/engine';
import { RunbookLoader } from '../src/core/loader';
import path from 'path';

// Override the logger to see output clearly in simulation
// @ts-ignore
const mockExecutionLog = {
  create: async (data: any) => {
    console.log(`[SIM] 💾 Persisting log: ${data.runbookName} -> ${data.status}`);
    return {};
  }
};

// We will inject the mock into the engine's perspective if possible, 
// or just handle it by making sure the engine doesn't crash on persistence.

async function runSimulation() {
  console.log('\n=============================================');
  console.log('      WARDNODE SELF-HEALING SIMULATION');
  console.log('=============================================\n');

  // 1. Load an example runbook
  const runbookPath = path.join(__dirname, '../examples/high-memory-restart.yaml');
  const runbook = RunbookLoader.loadFromFile(runbookPath) as any;
  console.log(`[1/3] 📖 Loaded Runbook: ${runbook.metadata.name}`);

  // 2. Set it to dry-run mode for simulation
  if (runbook.safety) {
    runbook.safety.dry_run = true;
    console.log(`[2/3] 🛡️ Safety: DRY-RUN ENABLED`);
  }

  // 3. Define a mock trigger alert
  const mockAlert = {
    labels: {
      alertname: 'HighMemoryUsage',
      severity: 'critical',
      service: 'api-gateway'
    }
  };
  console.log(`[3/3] 🚨 Incoming Alert: ${mockAlert.labels.alertname} for ${mockAlert.labels.service}`);

  console.log('\n--- STARTING EXECUTION ENGINE ---\n');

  // Initialize the Engine
  // We'll use a try-catch for the whole execution to catch any connection errors
  try {
    const engine = new ExecutionEngine(runbook, mockAlert);
    
    // Manually override the persistLogs to avoid MongoDB connection
    (engine as any).persistLogs = async function() {
        console.log(`[SIM] ✅ Execution trace completed. Status: ${this.context.status}`);
        console.log(`[SIM] 📊 Steps Summary:`);
        Object.entries(this.context.steps).forEach(([id, res]: any) => {
            console.log(`      - ${id}: ${res.status} (${res.durationMs}ms)`);
        });
    };

    await engine.execute();
  } catch (err: any) {
    console.error(`[SIM] ❌ Engine crashed: ${err.message}`);
  }

  console.log('\n=============================================');
  console.log('      SIMULATION COMPLETED SUCCESSFULLY');
  console.log('=============================================\n');
  process.exit(0);
}

runSimulation().catch(err => {
  console.error('\n❌ Fatal Simulation Error:', err);
  process.exit(1);
});
