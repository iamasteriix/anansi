---
name: agent-driver
description: Load when resuming Track B (agent driver) implementation work,
  or when an op needs to be added/changed.
---

> **Superseded (2026-12-06):** the A–K plan in `rebuild-plan` replaces
> the phases below. Rewrite this skill in session A2; until then, do
> not follow the phase list.

# Agent driver — roadmap

Primitive-level registration is the bet: any composed component is
drivable with zero per-component code. Registry is the contract.

Primitive names are TBD in the rebuild — the roadmap refers to "primitives"
generically. Resolve to real names once the RN-web wrapper layer exists.

Legend: [ ] todo  [~] in progress  [x] done  (dep) = blocked by

## Phase 0 — Vocabulary & decisions
  [ ] 0.1 Record shape (fields, types, nullability)
  [ ] 0.2 Id scheme: testID ?? `${primitive}:${path}`
  [ ] 0.3 Registry scope: context-scoped, singleton-backed, globally discoverable
  [ ] 0.4 Op return contracts: each op returns { ok, data?, error? }
  [ ] 0.5 Gating: build-time __DRIVER__, null-object when off
  ACCEPT: one-page spec appended to HANDOFF or promoted to skill stub

## Phase 1 — Registry core (no component dep)
  [ ] 1.1 Registry module: add/update/remove/walk/subscribe
  [ ] 1.2 `DriverProvider` + `useRegistry()` (context + module fallback)
  [ ] 1.3 Global root map keyed by root id (agent entry point)
  [ ] 1.4 `useDriverNode(record)` lifecycle hook
  [ ] 1.5 SSR/test isolation: per-provider, no cross-talk
  [ ] 1.6 Unit tests: add/remove/walk, nested providers, teardown
  ACCEPT: registry usable in isolation; no primitives wired yet

## Phase 2 — Registration at primitives
  (dep: v0.1 — RN-web wrapper layer + theme finalized)
  [ ] 2.1 Pressable primitive registers (role, press state, contentRect)
  [ ] 2.2 TextInput primitive registers (value, focus, contentRect)
  [ ] 2.3 Text primitive registers (text content, a11y)
  [ ] 2.4 Parent edge: primitive records parent primitive via context
  [ ] 2.5 resolveA11y output folded into record
  [ ] 2.6 RO → contentRect; gBCR → boundingRect
  [ ] 2.7 Coalesce to one registry write per frame
  [ ] 2.8 Verify tree walk over composed component = DOM order
  ACCEPT: any composed component drivable with zero per-component code

## Phase 3 — Ops MVP
  (dep: routing wired — state op reads React Navigation's route directly)
  [ ] 3.1 `tree` — registry walk, parent/child, a11y, testID
  [ ] 3.2 `tap` — via press primitive dispatch only
  [ ] 3.3 `type` — via text-input primitive dispatch only
  [ ] 3.4 `state` — snapshot; contract auto, app via `useDriverState`
  [ ] 3.5 `layout` — dual rect, coordinate space defined
  [ ] 3.6 `logs` — is_dev ring buffer, opt-in, ring size decided
  [ ] 3.7 `clock` — injectable; long-press first
  [ ] 3.8 `prefer` — driver store read first by useMediaQuery + theme
  [ ] 3.9 Op conformance tests against fixture component
  ACCEPT: agent drives a composed form (TextField + Button) end-to-end

## Phase 4 — Gating & prod posture
  [ ] 4.1 `__DRIVER__` build flag wired
  [ ] 4.2 Null-object no-ops when off; confirm tree-shake
  [ ] 4.3 Audit: no driver import in prod bundle
  [ ] 4.4 Dev-only default; env opt-in documented
  ACCEPT: prod build byte-diff shows zero driver surface

## Phase 5 — Native mirror spec
  [ ] 5.1 Per-op mapping table (contentRect/bounds, dispatch paths)
  [ ] 5.2 Primitive contract conformance: what native must implement
  [ ] 5.3 Confirm no per-platform UX divergence introduced
  ACCEPT: native author builds mirror from this skill alone

## Phase 6 — v2 (deferred)
  [ ] 6.1 Live state subscription
  [ ] 6.2 `screenshot` (web + native, parity requirement)
  [ ] 6.3 `perf`
  [ ] 6.4 Id scheme refinements if 0.2 proves leaky

## Cross-cutting
  [ ] C.1 Every phase: parity-audit new public surface
  [ ] C.2 Every session: handoff-ritual Condense + Skill Triggers
  [ ] C.3 Track B does not starve Track A batch items

## Open calls
- Registry home: context + module fallback (proposal accepted).
- Screenshot: stretch, v2.
- Prod leakage: none — gated out, hard requirement.
