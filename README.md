# Adobe Bridge Package

`package/` is the portable starter kit extracted from the finished project.

This folder keeps only reusable bridge code, reusable workflow knowledge, and starter templates. It intentionally excludes client assets, project exports, one-off debug scripts, and current-project editorial specs.

## What stays in this package

- reusable AE and Premiere bridge apps
- shared queue, contract, and planning packages
- generic workflow docs
- shot ref-pack templates
- project bootstrap and runtime bootstrap scripts

## What was excluded on purpose

- old project outputs and generated assets
- current-project notes, specs, QA frames, and exports
- one-off probe scripts in the old suite root
- hardcoded project names, absolute machine paths, and exposed API secrets

## First-time setup

```powershell
npm install
npm run bootstrap:runtime
npm run bootstrap:project -- -ProjectSlug demo-project
npm run doctor
```

The project bootstrap creates `project-output/<slug>/...` with empty folders for future work. The runtime bootstrap prepares `.runtime/ae-mcp-bridge` and `.runtime/premiere-cep-bridge` from the clean runtime backups in `apps/*/runtime`.

## Folder map

```text
package/
  apps/
  packages/
  docs/
  knowledge/
  templates/
  scripts/
  .runtime/
```

Use `knowledge/` for distilled learnings that survive across projects. Do not dump raw project notes there. Only add reusable rules, checklists, patterns, and templates.
