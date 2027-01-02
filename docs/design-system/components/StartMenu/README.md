# StartMenu

The app launcher that opens above the taskbar: a search field, the pinned-app grid, and a footer with the product name and Sleep.

**Source:** `StartMenu` in `src/components/desktop/StartMenu.tsx`. Classes: `hx-start`, `hx-search`, `hx-overline`, `hx-start__grid`, `hx-start__item`, `hx-icontile`, `hx-start__foot`, `hx-start__name`, `hx-iconbtn`, `hx-empty`.

## The consumer provides
- The app list: Lucide icon (20px, stroke 1.6), title, and a hint used only for search ("Speed, quality, cost").
- Search filters by title and hint; no match shows "No matching apps" in `color-faint`.

## Rules
- `color-mica`, `radius-lg`, `shadow-window`, max 560px; it is a `dialog` labelled "Start". Search autofocuses.
- The grid is 3 columns, 4 from `breakpoint-sm`. Items hover `color-ink-8`; icon tiles are `color-ink-10`.
- The footer names the product ("Helix"), never a provider.
