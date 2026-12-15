# Helix design system

The written guidelines for Helix: voice, colour, type, layout, icons, and the rules for each component. The same material is published as the Helix Design System page on claude.ai; this folder keeps it in the repo.

| Where | What |
| --- | --- |
| `packages/helix-css` | Tokens (`tokens.css`, `tokens.json`) and the `hx-` component classes (`helix.css`). |
| `packages/helix-react` | React components on those classes. |
| `docs/design-system/README.md` | This file: foundations and content rules. |
| `docs/design-system/providers.md` | How to name providers and models, statuses, keys and error copy. |
| `docs/design-system/charts.md` | Chart and usage-donut rules. |
| `docs/design-system/components/<Name>/` | Each component's rules (`README.md`) and a static example (`preview.html`). |
| `docs/design-system/components/index.d.ts` | Prop types for every component. |
| `docs/design-system/index.html` | Every preview on one page. Open it from a checkout of the repo; previews load the CSS from `packages/helix-css`. |

The app still styles itself with Tailwind (`src/styles.css`); the packages and these docs mirror it.

Helix is a Windows-style desktop for measuring any large language model: speed, hardware, quality and cost. The interface is a quiet instrument panel — steel on dusk, mono numerals, one shadow — in a Dark theme (the default) and a Light one, and it is **provider-agnostic**: it never takes on a model vendor's colours, logo, typeface or voice. The provider and model are data the UI displays, never a theme it wears. Read **Providers** before building anything that names a model, and **Charts** before plotting.

Load `packages/helix-css/tokens.css` (custom properties named as in the codebase's Tailwind theme — `--color-ink`, `--radius-sm`, `--shadow-window`) and `packages/helix-css/helix.css` (framework-free `hx-` classes reproducing each component). Dark is the default; put `data-theme="light"` on `<html>` for Light, or let the `ThemeSwitch` choose. The Helix repo ships the same layers as packages: `packages/helix-css` (tokens and classes) and `packages/helix-react` (React components on those classes). Fonts come from Google Fonts: `https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap` (helix.css imports it).

## Example

![Helix desktop, dark theme](screenshots/helix-app-dark.png)

![Helix desktop, light theme](screenshots/helix-app-light.png)

## Content fundamentals

**Voice.** Terse, technical, honest about uncertainty. Helix is a measuring tool: it says what it measured, how, and what it couldn't see. No hype, no exclamation marks, no emoji, no "AI-powered".

- Imperatives for empty states and next steps: "Run two probes to plot TTFT and throughput." "Run a bench to estimate SM efficiency from measured t/s and GPU bandwidth."
- Label estimates every time: "Peak VRAM · estimate", "Serving GPU (estimates)", "CUDA / SM (estimate)", "GPU est.". Say what was measured where: "TTFT, TPOT, and t/s are measured on the server."
- Say what a number can't tell you: "On a hosted API that includes queueing, so treat it as a lower bound."
- Speak about providers generically and from data. Write "Live speed, memory, quality, and cost for {model}", "{provider} is not set up on this server. Add {ENV_VAR} to the server environment." Never hard-code a vendor or model name in copy; the only names on screen come from the user's configured providers.

**Casing.** Sentence case for headings, buttons and labels: "Quick probe", "Run bench", "Clear history", "Latency across runs". App names are proper nouns in title case: Telemetry, Bench Lab, Eval Suite, Hardware, Cost Ledger, Settings, Recycle Bin. Metric acronyms stay uppercase: TTFT, TPOT, KV, VRAM, SM, MMLU, GSM8K. Model ids keep the provider's own spelling, in mono: `grok-4.5`, `claude-sonnet-5-5`, `llama3.1:70b`.

**Figures and symbols.**
- Units after a space: `412 ms`, `53.4 t/s`, `74.25 GB`, `286 W`, `$0.12/kWh`, `g CO₂`. Money: `$0.0004`; list prices as `$2 / $6` per 1M.
- No value yet: an em dash `—` (never 0, "N/A" or blank).
- Joins: a spaced middle dot between facts ("H100 80GB · estimate", "xAI · grok-4.5"), an arrow for flow ("Request → first token", "512 → 80" tokens), `+` for token sums ("512+80 tok").
- In progress: the verb's gerund with the ellipsis character — "Probing…", "Streaming…", "Running…", "Waiting for first token…".

**Person.** Mostly impersonal; "you" only in rare help text. The product refers to itself as Helix ("Click to wake Helix").

## Visual foundations

**Colour.** Two themes, Dark and Light, with the same token names; components never branch on the theme. Grounds from back to front: `color-dusk` (page, wells for inputs and streams), `color-mica` (window body, menus, flyouts), `color-mica-2` (the focused window's title bar — the only focus cue between windows). Raised content inside a window sits on the `color-ink-5` wash, not on a new grey. Text is `color-ink` for content, `color-muted` for labels and subtitles, `color-faint` for hints and placeholders. `color-accent` (steel) is the only brand hue: the primary button, the focused-app dot, range thumbs, KV cells and a single-model chart. Status colours — `color-ok`, `color-warn`, `color-bad` — mean state only and always come with a word or number. Comparing models uses `color-series-1`…`5`, never status colours and never a vendor's brand colour; the provider usage donut gives its three families slots 1–3. Anything that sits on the wallpaper photo — desktop labels, the lock screen — uses `color-on-photo` and the `color-scrim` tokens, which stay the same in both themes because the photo does.

**Type.** Figtree for interface text (`app-title`, `section-title`, `body`, `label`, `caption`, `caption-strong`, `note`, `overline`); IBM Plex Mono with tabular figures for every number, unit, model id and streamed output (`metric`, `readout`, `stream`, `clock`, `lock-clock`). Headings balance (`text-wrap: balance`), paragraphs use `pretty`. Overlines are uppercase via CSS with 0.025em tracking; titles and big figures tighten to −0.025em.

**Spacing and layout.** A 4px grid named by Tailwind step: windows pad `space-4`, sections stack `space-5` apart, tiles and buttons sit `space-2` apart, tiles pad `space-3`. Windows float on the wallpaper; the taskbar floats centred 0.4rem above the bottom edge (or the safe-area inset, if larger). Below `breakpoint-tab` (720px) windows fill the screen with no radius, desktop icons become a 3-column grid, and the taskbar grows to `size-taskbar-touch`. Every control is at least `size-control` (44px) on touch; compact 40px controls appear only inside rows and from `breakpoint-md` up.

**Shape.** `radius-sm` (8px) for controls and icon tiles, `radius-md` (12px) for tiles, wells, rows, the taskbar and flyouts, `radius-lg` (16px) for windows and the Start menu, `radius-full` for bars and dots, `radius-cell` (2px) for KV cells. `radius-xs` and `radius-xl` exist in the theme; only the provider monogram uses `radius-xs`.

**Elevation and borders.** One elevation, `shadow-window`, for everything that floats: windows, the taskbar, Start, flyouts. Tiles carry the `shadow-border` hairline ring; desktop tiles `shadow-icon`. Dividers are 1px `color-hairline`. There are no other borders, no cards with coloured edges, no gradients.

**Materials.** The taskbar is translucent `color-taskbar` with a 24px backdrop blur; desktop icon tiles are `color-mica-80` with a 12px blur; the docked usage widget is `color-mica` at 85% with a 12px blur; the lock screen dims the wallpaper with `color-scrim-55` and a 2px blur. Everything inside a window is opaque.

**Imagery.** One photograph: the dusk lake wallpaper (`public/wallpaper.jpg`) behind a `color-scrim-30` scrim, in both themes. No illustration, no mascots, no AI-art flourishes, and no vendor imagery.

**Motion.** Colour and transform changes run 150ms ease-out; buttons press to scale 0.96; bar fills animate width over 500ms ease-out. Windows open, close and move without animation. `prefers-reduced-motion` collapses every transition to 0.01ms.

**States.** Hover is a `color-ink-10` wash (`color-ink-8` in the Start grid, `color-ink-16` on ghost buttons); open or pressed `color-ink-12`; selected `color-ink-14`. Disabled is `opacity-disabled` (0.4) with a not-allowed cursor. Close buttons fill `color-bad` on hover with a `color-bad-fg` glyph. Keyboard focus is a 2px solid `color-focus-ring` outline with a 2px offset on every control (9.8:1 or better on every surface in Dark, 7.6:1 in Light); the prompt textarea's ring is `color-accent-70`.

**Contrast.** Measured on `color-mica`, the tile wash and `color-dusk`, Dark / Light: `color-ink` 14:1+ / 15.5:1+, `color-muted` 6.2:1+ / 6.3:1+, `color-faint` 4.6:1+ / 4.8:1+, `color-accent` 9.8:1+ / 7.6:1+, the status colours 5.5:1+ / 4.6:1+, `color-accent-fg` on `color-accent` 11.5:1 / 9.0:1, `color-bad-fg` on `color-bad` 6.4:1 / 5.5:1. Every text pair passes AA in both themes. Two source pairs that missed were fixed: `color-faint` was lifted from #6b7380 (3.3–3.9:1) to #848c99, and the close button's glyph moved from `color-ink` (2.6:1) to `color-bad-fg`. In Light the series colours drop below 3:1 on white (slot 1 reaches 4.1:1), so charts and the usage donut always carry values in words and numbers too.

## Iconography

Lucide (lucide-react 0.510), outline icons on a 24px grid, drawn with `currentColor`: 14px in title bars, 16px in the taskbar and inline, 20px for desktop and Start tiles. Stroke 1.75 at 14–16px, 1.6 at 20px. Icons take the text colour around them: `color-muted` in title bars and idle buttons, `color-ink` in the taskbar and tiles. `docs/design-system/assets/Icons/` holds the set Helix uses, exported in `color-ink` at stroke 1.75 for `<img>` use; in code, import from `lucide-react` instead so they recolour.

Each app has one icon: Telemetry `activity`, Bench Lab `gauge`, Eval Suite `flask-conical`, Hardware `cpu`, Cost Ledger `leaf`, Settings `settings-2`, Recycle Bin `trash-2`. Chrome: `search`, `power`, `minus`, `square`, `x`; errors `triangle-alert`. Providers get no icons: a provider is a two-letter monogram (`ProviderBadge`), never a vendor logo. No emoji anywhere.

The Helix mark (`docs/design-system/assets/Logos/helix-mark.svg`) is a rounded square holding two wave strands, the back strand at 45% opacity; it sits in the Start button at 20px in `color-ink`. The app icon (`helix-app-icon.svg`) is the browser favicon.

## Components

Every component in `components/` is a family found in the codebase, with its classes in `packages/helix-css/helix.css`, its prop contract in `components/index.d.ts` and its rules in its README: Button, AppHeader, Section, Tile, Bar, Note, Field, ChartFrame, KvPageMap, StreamPanel, SuiteRow, Window, Taskbar, Flyout, StartMenu, DesktopIcon, LockScreen. In the Helix repo, `packages/helix-react` implements them on the same classes.

**Intentional additions**, made to take Helix beyond one provider:
- `ProviderBadge` and its status line — the one way to name any provider and model.
- `ModelPicker` — providers as rows that name their server environment variables, models grouped by provider, a free model id, and unknown prices allowed.
- `UsageDonut` — the three provider families' share of tokens, always on screen: docked on the desktop from 1024px and as a ring in the taskbar tray.
- `ThemeSwitch` and the Light theme — System, Light or Dark, with every colour and shadow token defined for both.
- `color-series-1`…`5` — a validated categorical palette for comparing models, kept apart from the status colours.
- `color-focus-ring` — a visible keyboard focus style the source left to the browser.
- `color-scrim`, `color-on-photo` and `color-bad-fg` — surfaces and glyphs that stay legible in both themes.
