---
name: nav-contract
description: Load when adding a nav adapter, wiring a router, or debugging nav
  wiring. Holds the contract spec and adapter rules.
---
# Navigation contract

Contract at core. Routers are peer third-party plugins — no first-among-equals.
Core never imports a plugin.

## File layout
```
@core/nav/contract.ts       — types only, zero deps, no router imports
@core/nav/registry.ts       — registerNavAdapter(name, factory) | list() | get(name)
@core/nav/NavProvider.tsx   — <NavProvider adapter="react-router" options={...} />
@core/nav/hooks.ts          — useNavigate, useParams, useNavState, useCanGoBack, useCapabilities
@core/nav/Link.tsx          — wraps PressElement, never <a>/raw DOM
```

## Contract
```ts
type NavParams = Record<string, string | number | boolean | null>;
type NavEntry  = { key: string; route: string; params: NavParams };
type NavState  = { stack: NavEntry[]; current: NavEntry; canGoBack: boolean };

type NavCapabilities = {
  stack:    boolean;
  replace:  boolean;
  deepLink: boolean;
};

type NavAdapter = {
  capabilities: NavCapabilities;
  mount(el?: HTMLElement | null): void;
  unmount(): void;
  state(): NavState;
  subscribe(fn: (s: NavState) => void): () => void;
  push(route: string, params?: NavParams): void;
  replace(route: string, params?: NavParams): void;
  pop(): void;
  resolveUrl?(url: string): { route: string; params: NavParams } | null;
};
```

## Rules
- Plugin registers via side effect: `registerNavAdapter('react-router', factory)`.
  Consumer imports plugin module once, then mounts `NavProvider` by name.
- Hooks derive from context state + adapter methods. `useNavigate()` returns
  `{ push, replace, pop, canGoBack }` bound to the current adapter.
- Capability divergence is adapter's job, not core's. Consumers query
  `useCapabilities()`. `pop` on non-stack adapter = back, documented not hidden.
  File-based Expo Router sets `stack:false`, `push≡navigate`.
- Route identity: strings. `resolveUrl` is optional capability, not required.
- `<Link route params onPress? replace?>` — `PressElement` under the hood.
- Nav state flows into Track B `state` op (3.4) through this same contract —
  one source of truth, no parallel tree.

## Anticipated friction
- React Router: declarative/component-driven.
- Expo Router: file-based, app-level conventions.
- Impedance carried by `subscribe` and `params`. Native adapter does real
  translation, not wrapping.
```