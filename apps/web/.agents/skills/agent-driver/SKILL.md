---
name: agent-driver
description: Load when resuming Track B (agent driver) implementation, or
  when adding/changing a primitive registration, op, or id scheme.
---
# Agent driver

**The bet:** primitives are the contract. Any composed component is
drivable with zero per-component code. Ops are verbs bound to primitive
kinds; primitives are what the verbs address. Gated by build-time
`__DRIVER__`; tree-shakes to zero in prod.

**Expo Exact is the reference.** Ops tracked 1:1 with their ten
(`tree, screenshot, tap, type, state, layout, logs, clock, prefer, perf`).
Variations are arguments, not new commands.

## v0.1 op set
`tree, tap, type, state, layout, logs, clock, prefer`.
Deferred to v0.2: `screenshot`, `perf`, live state subscription.

## Primitive kinds

| Kind          | Registers | Grants (state / verbs)                              |
|---------------|-----------|-----------------------------------------------------|
| `view`        | no        | — (pure layout; would flood `tree`)                 |
| `press`       | yes       | `tap`; state pressed/hovered/disabled               |
| `text`        | yes       | state `text`                                        |
| `text-input`  | yes       | `type`; state value/focused/selection              |
| `scroll-view` | yes (G3)  | `tap <scroller> wheel/drag`; state offset/scrollable |

Composition (Theme/Group/Slot/Layer/Hover) is invisible to the driver.
Portaled nodes still carry a *contextual* parent.

## Record shape

    type PrimitiveKind = 'press' | 'text' | 'text-input' | 'scroll-view';

    type DriverRecord<K extends PrimitiveKind = PrimitiveKind> = {
      id: string;
      kind: K;
      parentId: string | null;   // CONTEXT tree, not geometry
      testID: string | null;
      handle: unknown;           // primitive's imperative ref
    };

- Dispatch is a **registry-level `Map<kind, dispatchImpl>`**, not on the
  record. Implication: every primitive MUST expose an imperative handle
  (`press()`, `setValue()`, `scrollBy()`). This is the contract native
  mirrors in J1.
- `state`, `a11y` are **live getters** behind the handle (fresh reads).
- `layout` measures per call.
- `tree` returns static fields only (`id, kind, parentId, testID, role`);
  no closures, no live reads.

## Identity

Three tiers. The falsifier: **agent holds id → sibling unmounts → id
must not point at a different node.**

- **Tier 1 — named.** Primitive supplies `testID` / React key / explicit
  id. Ops hold it across re-renders.
- **Tier 2 — uid.** No key: registry mints a uid at mount, never reused.
  Remount → new uid. Dead uid → `not-found` (never a wrong node).
- **Tier 3 — path.** Parent edge + sibling order. **Display only. Never
  an op handle.**

Identity tuple: `(parentId, testID, reactKey)`. This keeps list rows with
`testID="item"` distinct without registering wrappers.

**Collisions:** testID is unique *within parent*, not globally.
- different parents, same testID → fine
- same parent, same testID → dev warn; demote to tier 2; ops fail
  `{ok:false, error:'ambiguous', candidates:[…]}`. Never first/last-wins.

## Op envelope

Uniform async. `{ ok: boolean; data?: T; error?: E }`.

### Error codes (`ok: false`)

| Code          | When                                                       |
|---------------|------------------------------------------------------------|
| `not-found`   | id resolves to nothing (dead uid, unknown id)              |
| `ambiguous`   | testID collision → returns `candidates`                    |
| `bad-arg`     | unknown/unused argument, named in `argName`                |
| `wrong-kind`  | op applied to a kind that can't carry it                   |
| `unsupported` | platform gap. **Firing in v0.1 = bug, not declaration.**   |
| `blocked`     | exists, not actionable. `reason` REQUIRED: `disabled` /    |
|               | `readonly` / `inert` / `covered` / `off-screen`            |
| `internal`    | bug; report it                                             |

Payload: `{ code, message?, candidates?, argName?, reason?, id? }`.

### Expected-miss results (`ok: true`)

- `clock` → `{ settled: false, reason?, lastValue? }`
- `tap` scrolled=false → `{ scrolled: false, reason: 'off-screen' }`

**Principle:** if the op is a question (clock asks "did it settle?"),
an expected-miss is data. If the op asserts (tap says "hit this"), an
unusable target is an error.

## Registry scoping

- Scope: **context-scoped, singleton-backed, globally discoverable.**
- `DriverProvider` + `useRegistry()`. Fallback when no provider: a
  **module-level default registry** (one instance per app load —
  same pattern as old `listeners` / `groupContexts` consts).
- Global root map: `Map<string, Registry>`, keyed by root id.
  `DriverProvider` prop `rootId` optional, default `'default'`; collision
  → dev-warn, refuse overwrite.
- **Nested providers = isolation.** Inner shadows outer; outer `tree`
  does not see inner primitives. No cross-talk.
- Provider unmount → registry removed from root map; remount = new
  registry (tier-2 uids die).

## Deferred — resolve by spike

**Block 5 (op semantics payload shapes)** is shelved. Do not decide on
paper. At D1/H1, once a workspace exists, spike: registry + Press +
`tap`/`state`/`layout` against a fixture button. Whatever the spike
forces = the spec. Update this skill after the spike, not before.

Open sub-questions for that spike: exact `state` payload per kind;
`layout` rect shape (contentRect vs boundingRect — SKILL old phase 2.6
had both); `tree` payload beyond static fields; coalescing if `state`
reads prove slow.