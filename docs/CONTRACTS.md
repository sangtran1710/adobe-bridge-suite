# Contracts

## Minimal bridge contract

- Every command must have an `id`, `command`, `payload`, and `createdAt`.
- Every result must have an `id`, `ok`, `data`, `error`, and `createdAt`.
- Every bridge runtime must expose a heartbeat file with an `updatedAt` timestamp.

## Minimal queue layout

```text
<bridge-root>/
  commands/
    pending/
    inflight/
    archive/
    dead-letter/
  results/
  heartbeat.json
  heartbeat.last.json
```

## Portable package scope

- Shared queue inspection and doctor commands are implemented first.
- AE runtime scripts are treated as first-class assets and stored in-repo.
- Premiere runtime currently restores queue/heartbeat inspection first, then CEP/host assets later.
