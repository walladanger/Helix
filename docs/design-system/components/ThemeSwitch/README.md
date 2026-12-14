# ThemeSwitch

**Addition (light theme).** Chooses Helix's appearance: System, Light or Dark. Lives in Settings, in an "Appearance" section above Providers.

Source: the Appearance section of `src/components/apps/Settings.tsx`, with `src/lib/theme.ts` and `src/lib/use-theme-sync.ts`. Classes: `hx-seg`, `hx-seg__opt`.

## Behaviour
- **System** (the default) follows `prefers-color-scheme` and keeps following it while Helix is open. **Light** and **Dark** pin the theme.
- The choice sets `data-theme="light"` or `"dark"` on `<html>`, which swaps every colour and shadow token. Components never branch on the theme.
- Apply the saved choice before first paint (a small inline script in `<head>`), so a reload never flashes the other theme. Update `<meta name="theme-color">` to `color-dusk` for the theme in use.
- The wallpaper, its scrims (`color-scrim-30`, `color-scrim-55`) and text on the photo (`color-on-photo`) are the same in both themes.

## Rules
- A segmented control: `role="radiogroup"` labelled "Theme", each option `role="radio"` with `aria-checked`. Three words, no icons.
- Track: `color-dusk` with a `color-ink-10` ring, `radius-sm`, `space-1` padding. Options are 36px tall, `radius-xs`, `color-muted` text that turns `color-ink` on hover. The chosen option fills with `color-accent` and `color-accent-fg` text at weight 500.
- Follow it with a note: "System follows your device's light or dark setting."
