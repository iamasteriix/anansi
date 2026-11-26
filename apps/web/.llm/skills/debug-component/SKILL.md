---
name: debug-component
description: Load when the user names a single component to debug in this repo
  (e.g. "let's debug Button", "look at SectionList").
---
# Debug a component

1. Read `components/<name>/index.tsx` and `style.module.css` only. Do not re-read `@core`.
2. For every prop, trace: which `@core` primitive consumes it → does the primitive's
   contract match?
3. Check slot/group wiring against `Gotchas` in `HANDOFF.md`.
4. Check `resolveVariants` output against CSS: every class produced has a rule, every
   rule has a class produced. Report gaps both directions.
5. Report: (a) divergences from the native mirror, (b) `@core` contract violations,
   (c) CSS class gaps. Do not edit unless asked.