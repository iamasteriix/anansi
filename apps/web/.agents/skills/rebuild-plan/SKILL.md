---
name: rebuild-plan
description: Load when starting or resuming any rebuild session; the
  A–K stage list is the roadmap and one chunk = one session.
---
# Rebuild plan

Contracts (Stage A) gate all code. One chunk per session. Session
payload (design detail) is derived in-session; do not re-derive the
stage list.

- A1 theme vocabulary contract (spec only)
- A2 driver contract + `agent-driver` skill rewrite
- A3 component disposition + PageView/AppView ruling
- B1 repo skeleton, suffix resolution, CI, `__DRIVER__` stub
- C1 token normalizer (shared types, forked impls, build-time base)
- C2 theme resolver (shared breakpoint logic, forked token maps, glass)
- D1 registry core (shared; DriverProvider, useDriverNode, tests)
- E1 View + Text (theme prop, forked a11y, driver registration)
- E2 Press (Pressable state styling, hover, registration)
- E3 TextField (TextInput wrapper, payload normalization)
- F1 Layer web (portal, z-stack, focus trap, HoverElement)
- F2 HoverView + hover-list navigation
- G1 Button rewrite (slots, groups, variant→style, driver)
- G2 Badge, Icon, Toolbar
- G3 FlatList/SectionList (TanStack, measurement fork)
- G4 PageView/AppView (only if A3 keeps them)
- H1 ops: tree, tap, type, state
- H2 ops: layout, logs, clock, prefer
- H3 conformance harness (structural diff, web + native fixture)
- I1 gating: `__DRIVER__` both platforms, null-object, tree-shake audit
- J1 native pass: Layer fork, native conformance, byte-diff audit
- K1 v0.1 scope: stock React Navigation, install surface, parity audit