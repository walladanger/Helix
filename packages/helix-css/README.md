# @helix/css

The Helix design system as plain CSS: design tokens and framework-free `hx-` component classes, in a Dark theme (the default) and a Light one. Use it from React, Vue, Svelte or plain HTML. `@helix/react` renders the same classes.

Nothing here belongs to a model vendor. Providers appear as two-letter monograms, never logos or brand colours, and comparisons use a neutral five-colour series palette.

## Files

| file | what it is |
| --- | --- |
| `tokens.css` | Custom properties named as in the Helix app's Tailwind theme: `--color-ink`, `--radius-sm`, `--shadow-window`, `--space-4`, `--font-mono`. Generated from `tokens.json`; don't edit it by hand. |
| `helix.css` | The component classes (`hx-btn`, `hx-window`, `hx-usage`, `hx-seg` …). Reads only the tokens. Imports Figtree and IBM Plex Mono from Google Fonts. |
| `tokens.json` | The source tokens, with a usage note and measured contrast for every colour. |

## Use

Load the tokens first, then the classes:

```html
<link rel="stylesheet" href="@helix/css/tokens.css">
<link rel="stylesheet" href="@helix/css/helix.css">
```

```js
import "@helix/css/tokens.css";
import "@helix/css/helix.css";
```

## Themes

- Dark applies by default, on `:root` and on `[data-theme="dark"]`.
- `data-theme="light"` on `<html>` applies Light.
- With no `data-theme`, a device set to light mode also gets Light (`prefers-color-scheme`).

To let people choose, store "system", "light" or "dark", and set `data-theme` before first paint so a reload never flashes the other theme. `@helix/react` exports `themeBootScript()` and `useApplyTheme()` for this.

Text on the wallpaper photo (`--color-on-photo`) and its scrims (`--color-scrim-30`, `--color-scrim-55`) are the same in both themes, because the photo doesn't change.

## Contrast

Every text pair passes WCAG AA in both themes. Measured on the window, tile and page grounds, Dark / Light:

| token | Dark | Light |
| --- | --- | --- |
| `color-ink` | 14:1+ | 15.5:1+ |
| `color-muted` | 6.2:1+ | 6.3:1+ |
| `color-faint` | 4.6:1+ | 4.8:1+ |
| `color-accent` | 9.8:1+ | 7.6:1+ |
| status colours | 5.5:1+ | 4.6:1+ |

The series colours reach 3:1 against the Dark grounds. In Light only slot 1 does, so charts and the usage donut always show their values in text as well.

## Status

Version 0.1.0, MIT licence (see `LICENSE`). To publish to npm you need to own the `@helix` scope there; if you don't, rename the package first.
