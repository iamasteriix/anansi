---
name: theme-vocabulary
description: Load when working on tokens, the normalizer, ThemeSheet, or
  glass — anything that touches the theme contract.
---
# Theme vocabulary

Settled contract for tokens, coercion, theme construction, and glass.
The rebuild matches this surface exactly.

## Categories (7)
colors, typography, size, shape, optical, elevation, motion.

## Canonical value form
Every token value in `ThemeTokensType` is a string. Numbers are coerced by
the normalizer; strings pass through untouched.

## `TokenInput`
Consumer-facing, permissive. Every field optional at every level.

    type TokenInput = {
      [K in keyof ThemeTokensType]?: Partial<ThemeTokensType[K]>;
    };

## `tokenMeta`
Per-token coercion metadata. Lives beside `tokenShape` (merged: shape file
declares keys; meta adds kind + unit per key). Determines how numbers
become strings.

    type TokenKind =
      | { kind: 'color' }
      | { kind: 'raw' }
      | { kind: 'number' }
      | { kind: 'length'; unit: 'px'|'rem'|'%'|'ms'|'deg' };

Example (`motion`):

    motion: {
      durationBase:        { kind: 'length', unit: 'ms' },
      easingInX1:          { kind: 'raw' },
      springMass:          { kind: 'number' },
      transformTranslateX: { kind: 'length', unit: 'px' },
      transformScaleX:     { kind: 'number' },
      transformRotateX:    { kind: 'length', unit: 'deg' },
      // …
    }

## Coercion rules (input × kind → output)

| Input          | color         | raw           | number        | length(unit)         |
|----------------|---------------|---------------|---------------|----------------------|
| undefined      | base, no warn | base, no warn | base, no warn | base, no warn        |
| number (int)   | `'#rrggbb'`   | `String(n)`   | `String(n)`   | `` `${n}${unit}` ``  |
| number (float) | warn + base   | `String(n)`   | `String(n)`   | `` `${n}${unit}` ``  |
| string         | passthrough   | passthrough   | passthrough   | passthrough          |
| other          | warn + base   | warn + base   | warn + base   | warn + base          |
| unknown key    | drop + warn   | drop + warn   | drop + warn   | drop + warn          |

The rule consumers can rely on: **pass a number, get the right format for
that token; pass a string, we keep it as-is.** Strings are never coerced
(no unit appending, no color parsing, no trimming). Values are not
validated — only *types* are routed.

Never throws. `normalizeTheme` is internal (not exported).

## `normalizeTheme` (internal)

    const normalizeTheme = (
      input: TokenInput,
      base: ThemeTokensType,
    ): { tokens: ThemeTokensType; warnings: readonly string[] }

Pure — returns warnings as data. `base` is a parameter (testable with stub
tokens). The sole caller (`themes`) forwards warnings to `console.warn`
when `is_dev`.

## `ThemeSheet.themes`

    const themes = (
      base: ThemeTokensType,
      list: readonly (TokenInput & { name: string })[],
    ): Record<string, ThemeTokensType>

- `base` is **required** — no implicit platform default; call sites pass
  the platform `tokens` explicitly, or their own base.
- Missing fields per theme are filled from `base`.
- Does NOT mutate `base`.
- Returns `Record<name, full ThemeTokensType>`. Callers already have `base`,
  so it is not returned again.
- Multi-base is supported (consumer-supplied bases OK).

## Glass

    type TsGlass = {
      intensity?: 'faint' | 'subtle' | 'base' | 'strong';   // default 'base'
      tint?: TsIntent | TsSurface;                          // default 'raised'
      interactive?: boolean;                                // default false
    };

`ViewElement` accepts `glass?: boolean | TsGlass`. `true` ≡ `{}`.

- **Contract (both platforms):** background tint at `alpha × tint` via
  color-mix; backdrop blur + brightness per intensity; hairline top-edge
  highlight; hover and pressed overlays when interactive.
- **Forked mechanism:** web = CSS classes + `backdrop-filter` + `@supports`
  and `prefers-reduced-transparency` fallbacks; native = native blur.
- **No semantic divergence.** Only the mechanism forks.

## Shared vs forked inventory

| Surface                          | Web                             | Native                         | Split                |
|----------------------------------|---------------------------------|--------------------------------|----------------------|
| `tokenShape` + `tokenMeta`       | shared                          | shared                         | shared               |
| Token values                     | `tokens.web.ts`                 | `tokens.native.ts`             | **forked**           |
| `TokenInput`, `ThemeTokensType`  | shared                          | shared                         | shared               |
| `normalizeTheme`, `themes`       | shared                          | shared                         | shared               |
| `ResponsiveProp` resolution      | shared                          | shared                         | shared               |
| Key → styled value               | `var(--size-fixed1)` etc.       | literal from native tokens     | **forked**           |
| `resolveThemeSheet`              | → `CSSProperties`               | → RN `StyleProp`               | **forked**           |
| `toCSSVariables`                 | yes                             | n/a                            | web-only             |
| Breakpoint subscription          | `matchMedia`                    | `Dimensions.addEventListener`  | **forked**           |
| `ThemeProvider` body             | injects CSS vars on wrapper     | context + state only           | **forked**           |
| Glass mechanism                  | CSS + `backdrop-filter`         | native blur                    | **forked**           |
| `useMediaQuery` return           | `{ cssProperties, breakpoint }` | `{ style, breakpoint }`        | **forked** (bp half shared) |

## Not carried forward from old repo
- `ThemeSheet.themes` mutating `base` via `Object.assign`.
- `subscribeToViewport` reading `window` unguarded (SSR crash).
- `TsTracking` reused for `lineHeight` — now `TsLeading`.
- Silent `undefined` fallback in `resolveThemeSheetValue` — folded into
  warn policy above.