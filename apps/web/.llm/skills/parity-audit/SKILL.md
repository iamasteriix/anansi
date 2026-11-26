---
name: parity-audit
description: Load when comparing a component's public surface to its native
  counterpart, or when auditing RN docs for props that were dropped/renamed.
---
# Parity audit

1. Establish the reference surface: native mirror if it exists, else RN docs.
2. List every prop of the reference, then every prop of this repo's component.
3. Classify each: `shared` / `reference-only` / `web-only` / `renamed`.
4. Per mission: `reference-only` is fine (web drops it); `web-only` is a violation
   **unless** it's a deliberate expansion (check `HANDOFF.md` § Decisions).
5. A `renamed` prop requires an explicit decision in `HANDOFF.md` § Decisions before
   proceeding. `PageView` / `AppView` are pre-cleared expansions — do not re-litigate.