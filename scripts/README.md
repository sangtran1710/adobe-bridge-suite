# Scripts

- `bootstrap-runtime.mjs`: copies clean runtime backups from `apps/*/runtime` into `.runtime/*` and injects the correct local bridge paths.
- `bootstrap-project.ps1`: creates a clean `project-output/<slug>/` skeleton plus a `_template` shot ref-pack.
- `extract_prtranscript_words.py`: reusable transcript utility copied from the working project because it is already project-agnostic.
