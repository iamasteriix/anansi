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
- **Rebuild plan locked:** A–K, one session per chunk → `rebuild-plan`
  skill.
- **A1 (theme contract) is next.** No code until A1–A3 are accepted.
- **Agent driver:** model settled; contract spec pending A2.
- **Layer:** survives v0.1, forked per platform.

## Next actions
1. **A1 — Theme vocabulary contract** (own session, spec only):
   `TokenInput` (six categories), `ThemeTokensType`, `NormalizeTheme`
   signature, coercion/fallback/warn policy, glass contract, and the
   shared-vs-forked token map list. Accept: spec promoted to a skill stub.
2. **A2 — Driver contract** (own session): record shape, id scheme,
   primitive names, op envelope, frozen error codes; rewrite
   `agent-driver` skill. Accept: spec + skill updated.
3. **A3 — Component disposition lock** (own session): 15-component table
   + PageView/AppView ruling. Accept: table in HANDOFF.
4. **B1 — Skeleton** (own session): repo layout, suffix resolution, CI
   matrix (web + native), `__DRIVER__` stub, first commit = plan.

## Open questions the rebuild must answer
- Are `PageView` / `AppView` still the right shells, now that RN-web
  provides primitives they wrapped? → A3.
- Does the slot system survive theme change? (Slots are style-agnostic;
  verify in G1.)
- Do `LayerProvider` / `HoverElement` survive? → Yes; forked. See
  Decisions.
- Does the TanStack-backed list survive? → Yes. See Decisions.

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

### Platform model — 2026-12-06
- 2026-12-06 — Platforms stay separate by suffix (`acme-js/web`,
  `/native`, `/desktop`); porting cost = suffix swap. No
  `Platform.select`/`Platform.OS` in shared code. Fork line = mechanism.
- 2026-12-06 — Token vocabulary is the developer-facing compromise
  point: `TokenInput` → `ThemeTokensType` via normalizer. Base tokens
  build-time; consumer themes once-per-registration (memoized). Coerce →
  fallback → dev warn; never throw in prod.
- 2026-12-06 — Glass: `tint`/`intensity`/`interactive` are contract;
  mechanism forks. Web-only CSS fallbacks (`@supports`,
  `prefers-reduced-transparency`) are implementation, not contract.

### Agent driver — 2026-12-06
- 2026-12-06 — Record = neutral fields + forked closures; ops shared.
  Envelope `{ok,data?,error?}` and error-code set frozen. Conformance is
  structural (shape, codes, ordering), payload free — not byte-identical.

### Layer — 2026-12-06
- 2026-12-06 — Layer survives v0.1, forked per platform; portal host is
  platform-specific (web: DOM; native: J1). `modal`/`trapFocus`/
  `dismissOnOutside` are modes, not hosts.

### Process — 2026-12-06
- 2026-12-06 — Rebuild plan = stages A–K (`rebuild-plan` skill); one
  session per chunk. Contracts (A) gate all code.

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

## Skills
- `rebuild-plan` — load at the start of any rebuild session (A–K).
- `debug-component` — load when debugging a single component.
- `parity-audit` — load when comparing surfaces (ours vs RN).
- `handoff-ritual` — load at end of session.
- `agent-driver` — load when resuming Track B; roadmap superseded by
  `rebuild-plan`, rewrite in A2.

## Ritual
1. Rewrite `Current state` and `Next actions` from scratch.
2. Append new `Decisions` / `Gotchas` lines.
3. Apply a Condense Trigger from `handoff-ritual`.
4. Apply a Skill Trigger from `handoff-ritual`.