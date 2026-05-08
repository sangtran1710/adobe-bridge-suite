# Premiere Bridge App

This app is the future home for the reusable Premiere bridge, including any CEP panel, host script, and MCP-facing server code.

Keep Premiere-specific concerns here:

- CEP extension assets
- host ExtendScript or runtime adapters
- sequence, clip, and marker operations
- installation and rollback steps specific to Premiere

Avoid embedding project-level marker conventions here. Shared marker payload definitions should live in `packages/shared-types`.

## Current restored minimum

This app now contains:

- a small Node CLI for `status`, `doctor`, and `init`
- queue/heartbeat inspection against the surviving Premiere runtime root
- a placeholder [`runtime/`](./runtime) folder for future CEP/host assets
- runtime files that can be copied into `.runtime/premiere-cep-bridge` by `npm run bootstrap:runtime`

## Commands

```powershell
npm --workspace @adobe-bridge-suite/premiere-bridge run status
npm --workspace @adobe-bridge-suite/premiere-bridge run doctor
```

## Default runtime root

`.runtime/premiere-cep-bridge`

Override with `PREMIERE_BRIDGE_ROOT`.
