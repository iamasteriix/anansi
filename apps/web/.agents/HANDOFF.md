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
- **Full rewrite in progress.** Baseline repo is deprecated — kept only
  as a source of ideas (slots, groups, theme resolver shape, layer/hover
  primitives, agent-driver spec), not as code to preserve.
- New repo: empty. First commit is the rebuild plan (see Next actions).
- Agent driver: specced (Track B); roadmap under revision to target
  RN-web primitives. First-class for v0.2.
- Theming: needs to be rethought entirely. Deferred to its own
  conversation at the start of the rebuild session.

## Next actions

### Rebuild session — plan first, then execute
1. **Rethink theming.** RN-web style objects vs CSSProperties, and
   whether the breakpoint resolver survives. This is the innovation —
   do not skip or shortcut.
2. **Port `Button` + `TextField`** onto RN-web primitives with slots +
   a11y + driver registration intact. Gate before full rewrite.
3. **Lock v0.1 scope:** routing shipped — stock React Navigation on
   RN-web.
4. **Lock v0.2 scope:** agent driver as first-class citizen.

### Open questions the rebuild must answer
- Are `PageView` / `AppView` still the right shells, now that RN-web
  provides primitives they wrapped?
- Does the slot system survive theme change? (Slots don't depend on
  CSS; likely yes, but verify.)
- Do `LayerProvider` / `HoverElement` survive, or does RN-web have
  equivalents worth adopting?
- Does the TanStack-backed list survive? (See Decisions.)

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
  sub-optimal RN code to save effort. Lists are the test case: RN's
  lists are not web-optimized, so keep a TanStack-backed list unless a
  genuinely good web alternative exists.
- 2026-12-04 — Parity rule: if native can't, web doesn't. Surface
  parity is non-negotiable; internal divergence is fine.
- 2026-12-04 — Parity reference revised (supersedes 2026-11-26): RN is
  the foundation for both platforms via RN-web. Our surface = RN-web
  surface + theme/slots/driver additions, mirrored on native.

## Gotchas
- Prose responses stay <10 lines; code blocks excluded. (User directive.)
- Peer-dependency / installation parity is a recurring problem
  (`react-native-web` is today's example). Worth a system; revisit later.
- RN-web and RN diverge on lists and a handful of primitives. When a
  primitive misbehaves on web, check RN-web's docs before assuming the
  RN behavior holds — surface parity is not implementation parity.

## Skills
- `debug-component` — load when debugging a single component.
- `parity-audit` — load when comparing surfaces (ours vs RN).
- `handoff-ritual` — load at end of session.
- `agent-driver` — load when resuming Track B; roadmap is
  foundation-neutral, primitive names resolved in rebuild.

## Ritual
1. Rewrite `Current state` and `Next actions` from scratch.
2. Append new `Decisions` / `Gotchas` lines.
3. Apply a Condense Trigger from `handoff-ritual`.
4. Apply a Skill Trigger from `handoff-ritual`.
