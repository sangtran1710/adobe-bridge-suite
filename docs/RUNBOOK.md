# Runbook

## First local checks

From the workspace root:

```powershell
npm run bootstrap:runtime
npm run status:ae
npm run status:pr
npm run doctor
```

## Default runtime roots

- After Effects: `.runtime/ae-mcp-bridge`
- Premiere: `.runtime/premiere-cep-bridge`

Override with environment variables:

- `AE_BRIDGE_ROOT`
- `PREMIERE_BRIDGE_ROOT`

## Default generated output root

- Shared root: `project-output/<project-slug>/`
- Per-app root: `project-output/<project-slug>/apps/<app>/`

The default slug comes from `ADOBE_BRIDGE_PROJECT_SLUG` and falls back to `current-project`.

Per-app output overrides:

- `AE_EXPORT_ROOT`
- `PREMIERE_OUTPUT_ROOT`

## Restoration order

1. Bootstrap the runtime folders from `apps/*/runtime`.
2. Verify queue and heartbeat health.
3. Restore host-specific command surfaces.
4. Add project ref-packs and workflow knowledge.
5. Keep generated outputs outside of app source folders.
