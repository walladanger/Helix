# @helix/react

React components for the Helix design system. They render the `hx-` classes from `@helix/css`, so they look the same as the plain-CSS version and follow its Dark and Light themes. Every component is provider-agnostic: providers are data the UI shows, never a theme it wears.

## Setup

Requires React 18 or later. Load the stylesheets once, at the app root:

```tsx
import "@helix/css/tokens.css";
import "@helix/css/helix.css";
```

Icons are any outline icon component that takes `className` and `strokeWidth`. Helix uses `lucide-react`.

## Components

| group | components |
| --- | --- |
| Primitives | `Button`, `AppHeader`, `Section`, `Tile`, `Bar`, `Note`, `Field`, `SelectField`, `ChartFrame`, `Legend`, `KvPageMap`, `StreamPanel`, `SuiteRow` |
| Desktop shell | `Window`, `Taskbar`, `Flyout`, `StartMenu`, `DesktopIcon`, `LockScreen` |
| Providers | `ProviderBadge`, `ProviderMono`, `ProviderStatusTag`, `ProviderRow`, `ModelPicker`, `PriceEditor` |
| Usage | `UsageDonut`, `UsageRing`, `UsageTable`, `UsageWidget` |
| Theme | `ThemeSwitch` |

They are presentational: you own the state (window positions, the chosen model, saved prices, usage counts) and pass it in.

## Provider usage

Usage is per provider family. There are always three, in a fixed order with fixed colours: OpenAI-compatible (series 1), Anthropic (series 2) and Gemini (series 3). Missing families show at 0%.

```tsx
import { UsageWidget, type FamilyUsage } from "@helix/react";

const rows: FamilyUsage[] = [
  { family: "openai", label: "OpenAI-compatible", series: 1, calls: 18, tokens: 28000, costUsd: 0.0412, unpricedCalls: 2 },
  { family: "anthropic", label: "Anthropic", series: 2, calls: 9, tokens: 14000, costUsd: 0, unpricedCalls: 9 },
];

<UsageWidget rows={rows} />;
```

A family whose calls all lacked a price shows "pricing not set". One with some unpriced calls gets a "+" after its spend.

## Theme

```tsx
import { ThemeSwitch, themeBootScript, useApplyTheme, type ThemePreference } from "@helix/react";

function Appearance() {
  const [pref, setPref] = useState<ThemePreference>(() => (localStorage.getItem("helix-theme") as ThemePreference) ?? "system");
  useApplyTheme(pref);
  return <ThemeSwitch value={pref} onChange={(v) => { localStorage.setItem("helix-theme", v); setPref(v); }} />;
}

// In <head>, before first paint:
<script dangerouslySetInnerHTML={{ __html: themeBootScript("helix-theme") }} />;
```

## Build

`npm run build` in this folder writes `dist/` with JavaScript and type declarations, using the TypeScript from the Helix repo root. From the repo root, `npm run typecheck` checks this package and `npm test` runs its tests.

Version 0.1.0, MIT licence (see `LICENSE`). To publish to npm you need to own the `@helix` scope there; if you don't, rename the package first. Publish `@helix/css` first, since this package lists it as a peer dependency.
