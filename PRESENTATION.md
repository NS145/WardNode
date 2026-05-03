# WardNode: Engineering Presentation Guide 🛡️🚀

This guide is designed to help you present **WardNode** to your professors, highlighting the key engineering decisions and the production-grade nature of the project.

---

## 💎 The Value Proposition
Infrastructure failure is inevitable. Manual remediation is slow, error-prone, and expensive. **WardNode** is a declarative self-healing engine that bridges the gap between monitoring and resolution.

### Key Metrics to Mention:
- **MTTR Reduction**: How automation drops recovery time from minutes to seconds.
- **Toil Reduction**: Freeing up engineers from repetitive "restart" tasks.
- **Operational Safety**: Why we don't just run blind scripts (blast radius, safety windows).

---

## 🏗️ Technical Deep Dive

### 1. Declarative Runbooks (The "What")
- Show them `examples/high-memory-restart.yaml`.
- **Point**: "We don't write code to fix things; we define state."
- **Mention**: Strict JSON Schema validation ensuring "Fail-Fast" configuration.

### 2. The Execution Engine (The "How")
- **Architecture Diagram**: Reference the Mermaid diagram in the README.
- **Point**: "Context Propagation." The engine carries state (outputs) from step A to step B.
- **Example**: "If the restart failed, the engine knows it and switches to a scaling strategy automatically."

### 3. Distributed Queue (The "Scale")
- Mention **BullMQ** and **Redis**.
- **Point**: "Decoupling Ingestion from Execution."
- **Why**: "If the app crashes during a runbook execution, the job stays in Redis and is picked up by another worker. It's resilient."

### 4. The Safety Layer (The "Guardrails")
- Mention `dry_run` mode.
- Mention `safe_window` (e.g., "Don't run database migrations at 3 AM unless explicitly allowed").
- Mention **Mutex Locking**: "We never want two runbooks fighting over the same service."

---

## 🎭 The Live Demo (Simulation)

Run these two commands to show the "brain" of WardNode in action:

### Demo A: The Success Path
Shows a standard recovery where the first fix works.
```powershell
.\node_modules\.bin\ts-node --transpile-only tests/simulation.ts
```

### Demo B: The Intelligent Pivot (Self-Healing)
**The most important demo.** Shows the engine failing its first fix and automatically deciding to scale the service to maintain availability.
```powershell
.\node_modules\.bin\ts-node --transpile-only tests/simulation-failure.ts
```

---

## 🎓 Potential Professor Questions (Q&A)

**Q: How do you prevent a runbook from looping forever?**
*A: We implement cooldown periods and 'max_runs_per_hour' limits in the safety metadata.*

**Q: What happens if the API you're calling is down?**
*A: We have configurable retry policies with exponential backoff for every step.*

**Q: Why YAML instead of a custom DSL?**
*A: Familiarity for SREs. It integrates perfectly with existing standard Git-based workflows.*

---

**Good luck, Engineer! WardNode is ready to impress.**
