# Architecture

## Goal

Provide one reusable workspace for Adobe automation while keeping each host application isolated and stable.

## Why this workspace exists

The AE and Premiere tools already share several ideas:

- file-based command queues
- heartbeat and bridge health checks
- JSON request/result envelopes
- planning data that can move from editorial to motion

This workspace gives those common pieces a neutral home.

## Layers

### App bridges

Each Adobe application stays in its own app package:

- `apps/after-effects-bridge`
- `apps/premiere-bridge`

These packages own:

- host-specific scripts
- runtime installation steps
- command registration
- safety constraints unique to that app

### Shared packages

Shared packages own only code that can be reused without importing host-specific assumptions:

- queue transport primitives
- heartbeat/result helpers
- command/job schemas
- planning payload types

### Orchestrator

The orchestrator is the decision layer above both bridges.

Typical responsibilities:

- consult advisor models
- compare recommendations
- choose the final execution plan
- call Premiere and After Effects in the correct order

## Boundary rule

If code depends on Adobe DOM or host scripting APIs, keep it in an app package.

If code only depends on JSON payloads, filesystem queues, schemas, or planning logic, move it to a shared package.
