# parity-ui (web) — Handoff

## Mission
React framework where web and native share 100% API surface. Web-incompatible
native props (and vice-versa) are dropped entirely; internal divergence is fine
as long as surface parity holds. This repo is the **web** implementation; a
native implementation will mirror it component-for-component.

Parity is measured against *this* API, not against React Native. Components that
expand on RN (e.g. `PageView`, `AppView`) are expansions on both platforms — not
exceptions to the rule.

## Current state
- Intake complete: `@core`, `icons/`, 16 components. Nothing debugged yet.
- `@core` is the stable substrate; do not re-read unless a component's debug
  surfaces a contract question it can't answer.
- Known-broken (logged during intake, unverified):
  - `SectionList`: section `footer` row pushed *before* items.
  - `SectionList.scrollToLocation`: `itemIndex === null` guard misses `undefined`.
  - `FlatList`: `keyExtractor` reads `row[0]` — crashes on empty padded rows.
  - `FlatList` / `SectionList`: `initialScrollIndex`, `windowSize`, `extraData`
    destructured but not forwarded to `VirtualizedList`.
  - `Image`: `onLayout` payload is `{ layout, target }`, not `{ nativeEvent: {…} }`.
  - `Image`: layout effect deps `[onLayout]` defeat the latest-callback-ref pattern.
- Surface divergences to decide (choices, not bugs):
  - `Button` / `TextField`: `alignment` slotProp read pre-render — works today, fragile.
  - `TextField.Field` / `TextField.Text` are untagged → land in `default`, not slots.

## Next actions
1. Debug pass, one component per turn, in this order: `View` → `Press` → `Text` →
   `Image` → `Icon` → `Button` → `Badge` → `TextField` → `Toolbar` → `PageView` →
   `AppView` → `ScrollView` → `FlatList` → `SectionList` → `Drawer` → `HoverView`.
2. Per component: confirm surface, confirm `@core` contract adherence, list divergences,
   decide fix vs. accept. No edits unless asked; batch edits per user instruction.
3. Batch the "forwarding gaps" (`initialScrollIndex`/`windowSize`/`extraData`) as one fix.
4. When the web pass stabilizes, spec the native mirror for each component as its own
   skill (see Skill Triggers).

## Decisions
- 2026-11-26 — `HANDOFF.md` at repo root, ≤150 lines, rewritten not appended.
- 2026-11-26 — Intake was one-shot per sublibrary; debug is per-component.
- 2026-11-26 — `PageView` / `AppView` deliberately replace `SafeAreaView` /
  `SafeAreaProvider`. Expansion on both platforms. Do not rename to match RN.
- 2026-11-26 — Parity is web↔native, not web↔RN. RN docs are a *reference* for
  native-only props, not a target.

## Gotchas
- Slot props: `createSlot`'s `splitProps` deletes slot-only props before forwarding,
  so a parent reading `slotProp(el, 'alignment')` must run *before* the slot renders.
  Applies to `Button`, `TextField`, `Toolbar`, `Badge`, `PageView`.
- Every primitive wraps `onLayout` in `{ nativeEvent }` except `Image`.
- CSS module naming: `style.module.css` in most components, `styles.module.css` in
  `HoverView`. Imports differ; don't assume.
- `StyleSheet` and `ThemeSheet` both exist; `ThemeSheet.create` returns `Readonly<T>`.
- `useMediaQuery` returns `{ cssProperties, breakpoint }`; every primitive calls it.
- `createIcon`'s `fill` is destructured off, so `<svg fill='none'>` never carries the
  caller's fill down — only paths get it.
- Icons: only `ellipsis.tsx` was read. `plus` / `search` / `menu` exist; assume the
  `createIcon({ paths }) → IconComponent wrapper` pattern holds until proven otherwise.

## Skills
- `debug-component` — load when debugging a single component in this repo.
- `parity-audit` — load when comparing web↔native surfaces, or auditing RN for
  dropped/renamed props.
- `handoff-ritual` — load at end of session.

## Ritual
End of session:
1. Rewrite `Current state` and `Next actions` from scratch.
2. Append new `Decisions` / `Gotchas` lines.
3. Apply a Condense Trigger (from `handoff-ritual`).
4. Apply a Skill Trigger (from `handoff-ritual`).