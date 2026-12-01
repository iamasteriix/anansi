# parity-ui (web) — Handoff

## Mission
React framework where web and native share 100% API surface. Web-incompatible
native props (and vice-versa) are dropped entirely; internal divergence is fine
as long as surface parity holds. This repo is the **web** implementation; a
native implementation will mirror it component-for-component.

Parity is measured against *this* API, not against React Native. Components that
expand on RN (e.g. `PageView`, `AppView`) are expansions on both platforms — not
exceptions to the rule. Tauri is not a parity target: web render path, system
integration is a backend delta, no per-op mapping table.

## Current state
- Intake complete: `@core`, `icons/`, 16 components.
- **Track C (nav adapter) is active and urgent.** Contract spec complete; no
  adapter implementations yet; `Drawer` / `PageView` / `AppView` blocked on it.
- Track B (agent driver) specced, on hold until C lands.
- Debug queue: clean through `Text`; resumes at `Image`. C clears the tail.
- Known-broken (unverified unless noted):
  - `SectionList`: section `footer` row pushed *before* items.
  - `SectionList.scrollToLocation`: `itemIndex === null` guard misses `undefined`.
  - `FlatList`: `keyExtractor` reads `row[0]` — crashes on empty padded rows.
  - `FlatList` / `SectionList`: `initialScrollIndex`, `windowSize`, `extraData`
    destructured but not forwarded to `VirtualizedList`. ← batch item 3
  - `Image`: `onLayout` payload is `{ layout, target }`, not `{ nativeEvent: {…} }`.
  - `Image`: layout effect deps `[onLayout]` defeat the latest-callback-ref pattern.
- Surface divergences to decide (choices, not bugs):
  - `Button` / `TextField`: `alignment` slotProp read pre-render — works today, fragile.
  - `TextField.Field` / `TextField.Text` are untagged → land in `default`, not slots.

## Next actions

### Track C — nav adapter (resume here)
1. Stress-test `@core/nav/contract.ts` against React Router (web) and Expo
   Router (native) — top of next conversation. See `nav-contract` skill.
2. Build web adapter first: `registerNavAdapter('react-router', …)`.
3. Wire `Drawer` / `PageView` / `AppView` to `useNavigate` / `useParams` /
   `useNavState`.
4. Re-enter debug queue at those three.

### Track A — debug queue (resume after C tail)
`Image` → `Icon` → `Button` → `Badge` → `TextField` → `Toolbar` → `ScrollView`
→ `FlatList` → `SectionList` → `HoverView`. (`PageView` / `AppView` / `Drawer`
cleared by C.) Batch item 3 (forwarding gaps) still queued.

### Track B — agent driver (on hold)
Full roadmap in `agent-driver` skill. Do not resume until C lands.

## Decisions
- 2026-11-26 — `HANDOFF.md` at repo root, ≤150 lines, rewritten not appended.
- 2026-11-26 — Intake was one-shot per sublibrary; debug is per-component.
- 2026-11-26 — `PageView` / `AppView` deliberately replace `SafeAreaView` /
  `SafeAreaProvider`. Expansion on both platforms. Do not rename to match RN.
- 2026-11-26 — Parity is web↔native, not web↔RN. RN docs are a *reference* for
  native-only props, not a target.
- 2026-11-30 — Batch items 1 (`View.onLayout`) and 2 (`PressElement.onLayout`)
  landed.
- 2026-11-30 — `Text` clamp: user `style` overrides `lines`. `lines` is a
  convenience default, not a hard constraint.
- 2026-11-30 — `TextElement` lives in `@core`; `Text` is a thin wrapper.
- 2026-11-30 — Expo Exact rejected as platform target: shared behavior across
  platforms > per-platform optimization. No new language; no dropping React (yet).
- 2026-11-30 — Agent-driver direction approved (Track B).
- 2026-12-01 — Tauri is not a parity target: web render path, system integration
  is a backend delta.
- 2026-12-01 — Agent driver registers at the **primitive** level, not component
  level. Registry is the contract; any `@core`-composed component is drivable
  with zero per-component code.
- 2026-12-01 — Agent driver gated by build-time `__DRIVER__`; null-object no-ops
  when off; must tree-shake to zero in prod.
- 2026-12-01 — Nav contract at `@core/nav/contract.ts`; routers are peer
  third-party plugins, no first-among-equals. Core never imports a plugin.
- 2026-12-01 — Nav route identity: strings; `resolveUrl` is an optional
  capability, not required.
- 2026-12-01 — Nav capability divergence is adapter's job, not core's:
  file-based routers set `stack:false`, `push≡navigate`.

## Gotchas
- Slot props: `createSlot`'s `splitProps` deletes slot-only props before
  forwarding, so a parent reading `slotProp(el, 'alignment')` must run *before*
  the slot renders. Applies to `Button`, `TextField`, `Toolbar`, `Badge`,
  `PageView`.
- Every primitive wraps `onLayout` in `{ nativeEvent }` except `Image`.
- CSS module naming: `style.module.css` in most components, `styles.module.css`
  in `HoverView`. Imports differ; don't assume.
- `StyleSheet` and `ThemeSheet` both exist; `ThemeSheet.create` returns
  `Readonly<T>`.
- `useMediaQuery` returns `{ cssProperties, breakpoint }`; every primitive calls it.
- `createIcon`'s `fill` is destructured off, so `<svg fill='none'>` never carries
  the caller's fill down — only paths get it.
- Icons: only `ellipsis.tsx` was read. `plus` / `search` / `menu` exist; assume
  the `createIcon({ paths }) → IconComponent wrapper` pattern holds until proven.
- Memory layer is `AGENTS.md` at repo root (auto-loaded); skills in `.agents/skills/`.
- `TextElement` (in `@core`) owns p/span nesting via `TextContext`; `Text` is a wrapper.
- **Prose responses stay <10 lines; code blocks excluded.** (User directive,
  2026-12-01.)
- Nav adapters: React Router is declarative/component-driven; Expo Router is
  file-based. `subscribe` and `params` carry the impedance — native adapter
  does real translation, not wrapping.

## Skills
- `debug-component` — load when debugging a single component in this repo.
- `parity-audit` — load when comparing web↔native surfaces, or auditing RN.
- `handoff-ritual` — load at end of session.
- `agent-driver` — load when resuming Track B (agent driver). Holds the
  exhaustive roadmap.
- `nav-contract` — load when adding a nav adapter or debugging nav wiring.
  Holds the contract spec.

## Ritual
End of session:
1. Rewrite `Current state` and `Next actions` from scratch.
2. Append new `Decisions` / `Gotchas` lines.
3. Apply a Condense Trigger (from `handoff-ritual`).
4. Apply a Skill Trigger (from `handoff-ritual`).
