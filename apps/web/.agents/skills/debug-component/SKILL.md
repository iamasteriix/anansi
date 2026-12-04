---
name: debug-component
description: Load when the user names a single component to debug in this
  repo (e.g. "let's debug Button").
---
# Debug a component

Repo layout is settled at rebuild time — adjust paths below if the new
repo diverges from `components/<name>/`. The approach does not change.

1. Read the component's source and its styles only. Do not re-read primitives.
2. For every prop, trace: which primitive consumes it → does the primitive's
   contract match?
3. Check slot/group wiring against `Gotchas` in `HANDOFF.md`.
4. Check variants output against CSS/styles: every class/style produced has
   a rule, every rule has a class/style produced. Report gaps both directions.
5. Report: (a) divergences from the RN reference (via RN-web docs), (b)
   primitive contract violations, (c) style gaps. Do not edit unless asked.