# ADR 003: Dry-Run Strategy

## Context
Safety is paramount. Engineers must be able to test runbooks without impacting production environments.

## Decision
Implement a **per-step simulation layer** controlled by a global `dry_run` flag in the runbook metadata.

## Rationale
1. **Safety**: By checking the flag at the executor level, we ensure that no destructive code paths are even reached.
2. **Observability**: Even in dry-run mode, the engine logs the entire execution trace, showing what *would* have happened.
3. **Simplicity**: Easy to implement across all executor types.

## Implementation Details
Each executor checks `context.runbook.safety.dry_run`. If true, it returns a mock success result with descriptive output instead of executing the actual payload.
