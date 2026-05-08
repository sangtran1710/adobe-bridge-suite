# AE Shot Workflow

## Purpose

- Stop the agent from guessing layout by eye.
- Force each shot through one measurable workflow.
- Make review depend on fresh exports, not stale timeline state.

## Core rule

Each shot must have exactly one working packet:

- one canonical shot brief
- one canonical ref image set
- one canonical validation profile
- one canonical live script path

If two docs disagree, the shot is not ready for mutation yet.

## Folder contract

Keep per-shot working packets here:

- `project-output/<project-slug>/ref-packs/<shot-id>/`

Each ref-pack should contain:

- `shot-brief.md`
- `must-match.md`
- `forbidden.md`
- `hold-frame.txt`
- `family.txt`
- `live-script.txt`
- `profile.json`
- `refs/`
- `exports/`
- `notes/`

## Required execution loop

1. `doctor`
Confirm the bridge heartbeat is fresh before doing anything else.

2. `inspect`
Read comp details, text props, and geometry for the shot you plan to touch.

3. `validate baseline`
Run layout validation with the shot profile and save the result if it fails.

4. `mutate surgically`
Change only the requested shot or layer group.

5. `export fresh frame`
Export the hold frame or requested review frames immediately after the mutation.

6. `compare against ref-pack`
Check `must-match.md`, `forbidden.md`, and the exported frame against approved refs.

7. `declare result`
Report family used, exact layers touched, fresh export path, and any remaining mismatch.

## Shot intake checklist

Before the agent edits a shot, the ref-pack must answer:

- What comp is canonical?
- What template family is canonical?
- What exact frame is the approval hold?
- What is the approved reference image?
- What is the live build or mutate script?
- What changes are forbidden?

If any answer is missing, stop guessing and inspect the template first.
