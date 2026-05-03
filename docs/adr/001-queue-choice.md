# ADR 001: Choice of Distributed Queue System

## Context
WardNode needs to execute runbooks asynchronously to handle high concurrency (500+ runs) and provide resilience against app crashes. We need a system that supports retries, concurrency control, and state management.

## Decision
We will use **BullMQ** backed by **Redis**.

## Rationale
1. **Performance**: Redis-based queuing is extremely fast, meeting our <200ms overhead requirement.
2. **Reliability**: BullMQ provides "At-least-once" delivery guarantees and handles parent-child job relationships which is useful for step execution.
3. **Features**: It supports delayed jobs (for cooldowns), repeatable jobs (for scheduling), and complex concurrency settings out of the box.
4. **Ecosystem**: Large community and robust TypeScript support.

## Alternatives Considered
- **RabbitMQ**: More complex to manage and overkill for our current requirements.
- **Kafka**: Excellent for event streaming but adds significant operational overhead for simple job queuing.
- **In-memory (Bull)**: Not suitable for multi-node deployments or persistence during crashes.
