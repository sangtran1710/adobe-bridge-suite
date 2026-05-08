# After Effects Bridge App

This app is the reusable After Effects bridge layer for portable editing and motion workflows.

Keep AE-specific concerns here:

- JSX scripts
- bridge installation flow
- AE host capability checks
- comp, layer, text, and render operations

Do not place project-specific templates or production prompts here unless they are truly reusable.

## Current restored minimum

This app now contains:

- a small Node CLI for `status`, `doctor`, and `init`
- a repo-local backup of the surviving AE runtime scripts in [`runtime/`](./runtime)
- shared queue/heartbeat inspection powered by `packages/bridge-core`
- runtime files that can be copied into `.runtime/ae-mcp-bridge` by `npm run bootstrap:runtime`

## Commands

```powershell
npm --workspace @adobe-bridge-suite/after-effects-bridge run status
npm --workspace @adobe-bridge-suite/after-effects-bridge run doctor
npm --workspace @adobe-bridge-suite/after-effects-bridge run cli -- list-comps
npm --workspace @adobe-bridge-suite/after-effects-bridge run cli -- probe-active-shot 420
npm --workspace @adobe-bridge-suite/after-effects-bridge run cli -- export-frame "MotionComp" 420 "D:\temp\frame.png"
npm --workspace @adobe-bridge-suite/after-effects-bridge run cli -- validate-layout "Shot 01" ".\templates\shot-ref-pack\profile.json" 95.0
npm --workspace @adobe-bridge-suite/after-effects-bridge run cli -- apply-patch "M04 Why More Families v2" "M04 Property Value" "{\"opacity\":0,\"timeInSeconds\":1.24}"
```

If `export-frame` is called without an explicit output path, it auto-writes to:

`project-output/<project-slug>/apps/after-effects/exports/<YYYY-MM-DD>/`

Set `<project-slug>` with `ADOBE_BRIDGE_PROJECT_SLUG`, or override with `AE_EXPORT_ROOT`.

## Current command surface

Current aliases exposed by the CLI:

- `list-comps`
- `comp-details <compName>`
- `list-markers <compName>`
- `probe-active-shot [timeInSeconds]`
- `text-props <compName> <layerName> [timeInSeconds]`
- `layer-geometry <compName> <layerName> [timeInSeconds]`
- `export-frame <compName> <timeInSeconds> <outputPath>`
- `validate-layout <compName> <profileJsonOrPath> [timeInSeconds] [--style-checks true|false] [--placement-checks true|false] [--track-matte-checks true|false]`
- `qa-preflight <compName> <profileJsonOrPath> [timeInSeconds]`
- `set-enabled <compName> <layerName> <true|false>`
- `remove-layer <compName> <layerName>`
- `apply-patch <compName> <layerName> <jsonOrJsonFile>`
- `set-keyframes <compName> <layerName> <propertyName> <jsonOrJsonFile>`
- `create-text <jsonOrJsonFile>`
- `create-shape <jsonOrJsonFile>`
- `add-comp-layer <jsonOrJsonFile>`
- `run <bridgeCommand> <jsonOrJsonFile>`

Every mutating call goes through:

1. heartbeat readiness check
2. command file write to `commands/pending`
3. wait for per-command result file
4. hard fail on runtime error result

## Recommended Shot Workflow

When a shot is layout-sensitive, use this loop:

1. `doctor`
2. `comp-details`, `text-props`, `layer-geometry`
3. `validate-layout` or `qa-preflight`
4. mutate the shot
5. `export-frame`
6. compare the fresh export against the shot ref-pack

Reference workflow doc:

- `knowledge/AE_SHOT_WORKFLOW.md`

## Default runtime root

`.runtime/ae-mcp-bridge`

Override with `AE_BRIDGE_ROOT`.
