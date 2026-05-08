# Migration Notes

This package is intentionally project-agnostic. Nothing here should assume a specific client, show, channel, or template pack.

## Suggested mapping

### From an existing After Effects tool

Keep in `apps/after-effects-bridge`:

- MCP server entrypoint
- AE bridge runtime
- JSX scripts
- AE worker logic
- AE-only template application code

Consider extracting to `packages/bridge-core`:

- filesystem queue helpers
- heartbeat/result polling helpers
- command envelope utilities

Consider extracting to `packages/shared-types`:

- job manifests
- review payload schemas
- template profile types that are not AE runtime-specific

### From an existing Premiere tool

Keep in `apps/premiere-bridge`:

- CEP extension files
- Premiere ExtendScript host handlers
- Premiere MCP entrypoint
- Premiere safety rules

Consider extracting to `packages/bridge-core`:

- queue directory conventions
- atomic JSON write helpers
- result polling helpers

Consider extracting to `packages/shared-types`:

- marker metadata schemas
- motion-plan payloads
- sequence action payload contracts

## What not to migrate directly

- client-specific marker prefixes
- client-specific template names
- hardcoded profile paths
- prompts that mention one active production
- filenames that assume a single workspace layout

## Recommended order

1. Make both current tools runnable as-is.
2. Extract shared filesystem transport into `packages/bridge-core`.
3. Extract shared schemas into `packages/shared-types`.
4. Add planning logic in `packages/planning-core`.
5. Build the orchestrator last.
