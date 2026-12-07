# parity-ui — Handoff

## Mission
React framework where web and native share 100% API surface — including
installation and configuration. Web-incompatible native props (and
vice-versa) are dropped entirely; internal divergence is fine as long as
surface parity holds. RN is the reference for both platforms; web runs on
react-native-web, native mirrors it component-for-component. Components
that expand on RN (e.g. `PageView`, `AppView`) are expansions on both
platforms.

## Current state
- **Full rewrite in progress.** Baseline deprecated; mined for ideas
  only. New repo: empty — B1 writes the first commit.
- **Platform model locked** (2026-12-06): suffix-separated sources;
  shared = pure data/functions + contracts; mechanism forks. Tokens are
  the only developer-facing compromise.
- **Rebuild plan locked:** A–K, one session per chunk → `rebuild-plan`.
- **A1–A3 accepted.** Theme → `theme-vocabulary`. Driver → `agent-driver`
  (rewritten). Disposition in Decisions.
- **B1 (skeleton) is next.** No code until then.

## Next actions
1. **B1 — Skeleton**: repo layout, suffix resolution, CI matrix (web +
   native), `__DRIVER__` stub, first commit = plan.
2. **C1 — Token normalizer**: shared types, forked impls, build-time base.
3. **C2 — Theme resolver**: shared breakpoints, forked token maps, glass.
4. **D1 — Registry core** + driver Block 5 spike (`agent-driver`
   § Deferred).

## Open questions
- Driver op payload shapes (Block 5) — resolved by D1 spike, not on paper.
- Does the slot system survive theme change? Verify in G1.
- Is `PageView`/`AppView` still non-redundant after insets land? G4.

## Decisions

### Foundational — these bind the rebuild
- 2026-11-26 — `PageView` / `AppView` are deliberate expansions on both
  platforms (native: SafeAreaView / SafeAreaProvider). Do not rename.
- 2026-11-30 — Expo Exact rejected: shared behavior > per-platform
  optimization. No new language; no dropping React (yet).
- 2026-12-01 — Tauri is not a parity target: web render path, system
  integration is a backend delta.
- 2026-12-01 — Agent driver registers at the primitive level. Any
  composed component is drivable with zero per-component code. Gated by
  build-time `__DRIVER__`; tree-shakes to zero in prod.

### Pivot — reason and shape
- 2026-12-04 — PIVOT: rebuild on react-native-web. v0.1 ships routing;
  v0.2 makes the agent driver first-class. Triggers: routing fight cost
  real time; RN-web matured underneath us; re-implementing proven
  technology is not the point.
- 2026-12-04 — Navigators: stock @react-navigation/* (RN-web on web).
  No custom navigators. Our StackNavigator / DrawerNavigator are retired.
- 2026-12-04 — Router: React Navigation only. No adapter registry, no
  router-agnosticism. `@core` depends on it internally; consumer installs
  `@core` only and never imports `@react-navigation/*`.
- 2026-12-04 — Our `Drawer` component retired: the drawer package ships
  a working alternative. Custom drawer UI, if any, is `drawerContent`.

### Philosophy
- 2026-12-04 — Don't reinvent working wheels; also don't carry
  sub-optimal RN code to save effort. Lists are the test case: keep a
  TanStack-backed list unless a genuinely good web alternative exists.
- 2026-12-04 — Parity rule: if native can't, web doesn't. Surface parity
  is non-negotiable; internal divergence is fine.
- 2026-12-04 — Parity reference revised (supersedes 2026-11-26): RN is
  the foundation for both platforms via RN-web. Our surface = RN-web
  surface + theme/slots/driver additions, mirrored on native.

### Platform model — 2026-12-06
- 2026-12-06 — Platforms stay separate by suffix (`acme-js/web`,
  `/native`, `/desktop`); porting cost = suffix swap. No
  `Platform.select`/`Platform.OS` in shared code. Fork line = mechanism.
- 2026-12-06 — Token vocabulary is the developer-facing compromise
  point. Base tokens build-time; consumer themes once-per-registration
  (memoized). Coerce → fallback → dev warn; never throw in prod.
- 2026-12-06 — Glass: `tint`/`intensity`/`interactive` are contract;
  mechanism forks. Web-only CSS fallbacks are implementation, not contract.

### Theme vocabulary — 2026-12-07 (A1)
- 2026-12-07 — Seven categories (colors, typography, size, shape,
  optical, elevation, motion). Canonical token value = string.
- 2026-12-07 — Normalizer coerces by input *type*, not value: numbers
  formatted per `tokenMeta`; strings pass through. Internal; never throws.
- 2026-12-07 — `ThemeSheet.themes(base, list)`: base required, no
  mutation, returns `Record<name, full>`. Multi-base OK.
- 2026-12-07 — `TsLeading` split from `TsTracking`.
- Detail: `theme-vocabulary` skill.

### Agent driver — 2026-12-06 / 2026-12-07 (A2)
- 2026-12-06 — Record = neutral fields + forked closures; ops shared.
  Envelope `{ok,data?,error?}` and error-code set frozen. Conformance is
  structural (shape, codes, ordering), payload free.
- 2026-12-07 — Ops tracked 1:1 with Expo Exact's ten. v0.1 ships eight
  (`tree, tap, type, state, layout, logs, clock, prefer`); `screenshot`,
  `perf`, live state → v0.2.
- 2026-12-07 — Primitive kinds: `press`, `text`, `text-input`,
  `scroll-view` (G3). `view` not registered. Composition invisible.
  No `scroll` op — `tap <scroller> wheel|drag` + implicit scroll-into-view.
- 2026-12-07 — **Every primitive exposes an imperative handle.** Dispatch
  is a registry-level `Map<kind, dispatchImpl>`. Handle is the contract
  native mirrors in J1.
- 2026-12-07 — `state`/`a11y` live getters; `layout` per-call; `tree`
  static fields only.
- 2026-12-07 — Identity tuple `(parentId, testID, reactKey)`; three tiers
  (named / uid / path-display-only); parent-local testID scoping;
  ambiguity fails loud with `candidates`.
- 2026-12-07 — Error codes: `not-found, ambiguous, bad-arg, wrong-kind,
  unsupported, blocked (reason required), internal`. Expected-miss =
  `ok:true` + status, not an error.
- 2026-12-07 — Registry: context-scoped, module-level default fallback,
  root map keyed by rootId. Nested providers isolate.
- **Block 5 (op payload shapes) deferred to D1 spike.**
- Detail: `agent-driver` skill.

### Component disposition — 2026-12-07 (A3)
- 2026-12-07 — Keep: View, Text, Press, TextInput, ScrollView,
  TextField, Button, Badge, Icon, Toolbar, FlatList, SectionList, Layer,
  HoverView, Link, PageView, AppView.
- 2026-12-07 — Retired (our wrappers only — stock packages used):
  `StackNavigator`, `DrawerNavigator`, `Drawer`.
- 2026-12-07 — **`@core` re-exports** stock navigators
  (`NavigationContainer`, `createNativeStackNavigator`,
  `createDrawerNavigator`, `createBottomTabNavigator`). Consumer imports
  `@core` only.
- 2026-12-07 — `PageView`/`AppView` confirmed kept, no rename. They
  absorb safe-area divergence; dropping them forces consumers to import
  `react-native-safe-area-context`, breaking 2026-12-04.

### Layer — 2026-12-06
- 2026-12-06 — Layer survives v0.1, forked per platform; portal host is
  platform-specific (web: DOM; native: J1). `modal`/`trapFocus`/
  `dismissOnOutside` are modes, not hosts.

### Process — 2026-12-06 / 2026-12-07
- 2026-12-06 — Rebuild plan = stages A–K (`rebuild-plan` skill); one
  session per chunk. Contracts (A) gate all code.
- 2026-12-07 — HANDOFF is rewritten whole at session end. No partial
  patches.

## Gotchas
- Prose responses stay <10 lines; code blocks excluded. (User directive.)
- Peer-dependency / installation parity is a recurring problem; worth a
  system; revisit later.
- RN-web and RN diverge on lists and a handful of primitives; check
  RN-web docs before assuming the RN behavior holds.
- RN-web: every `View` is its own stacking context — Layer must always
  portal, never render inline.
- RN-web: `pointerEvents` in a style object is dropped for
  `box-none`/`box-only`; use the prop.
- `Platform.OS`/`Platform.select` in a non-suffixed file = fork signal.
- `resolveA11y` emits `aria-*` today; fork (web) / `accessibility*`
  (native). Output shape is contract; keys are not.
- Driver + theme gotchas live in their skills (`agent-driver`,
  `theme-vocabulary`) — read those before touching either.

## Skills
- `rebuild-plan` — load at the start of any rebuild session (A–K).
- `theme-vocabulary` — load when touching tokens, normalizer,
  ThemeSheet, or glass.
- `agent-driver` — load when resuming Track B, or adding/changing a
  primitive registration, op, or id scheme.
- `debug-component` — load when debugging a single component.
- `parity-audit` — load when comparing surfaces (ours vs RN).
- `handoff-ritual` — load at end of session.

## Ritual
1. Rewrite `Current state` and `Next actions` from scratch.
2. Rewrite the whole file — no partial patches.
3. Append new `Decisions` / `Gotchas` lines.
4. Apply a Condense Trigger from `handoff-ritual`.
5. Apply a Skill Trigger from `handoff-ritual`.