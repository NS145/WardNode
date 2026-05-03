# ADR 004: Mutex Locking Strategy

## Context
To prevent race conditions or conflicting actions, only one runbook should touch a specific resource (e.g., a specific service's pods) at a time.

## Decision
We will use **Distributed Locking via Redis (Redlock algorithm)**.

## Rationale
1. **Consistency**: Redis provides a reliable way to manage locks across multiple instances of WardNode.
2. **Infrastructure**: We are already using Redis for BullMQ, so no new infrastructure is required.
3. **Control**: The `mutex_key` in the runbook YAML allows SREs to define the granularity of the lock (per-service, per-namespace, etc.).

## Alternatives Considered
- **Database Locks (MongoDB)**: Slower and can lead to performance bottlenecks under high load.
- **In-memory Locks**: Does not work in multi-node/distributed deployments.
