# DesktopIcon

A shortcut on the wallpaper: a frosted 44px tile with the app's icon over a two-line label with a drop shadow.

**Source:** the desktop `<nav>` in `src/components/desktop/Desktop.tsx`. Classes: `hx-desktop` (wallpaper ground with the `color-scrim-30` scrim; labels and icons in `color-on-photo`, hover `color-on-photo-10` — the same in both themes, because the photo does not change), `hx-deskicon`, `hx-deskicon__tile`, `hx-deskicon__label`.

## The consumer provides
- Icon and title per app. One click opens or focuses the window.

## Rules
- Tile: `color-mica-80` with a 12px backdrop blur and its icon in `color-ink` (so it follows the theme) and the `shadow-icon` ring, `radius-sm`. Label: `caption-strong` at line-height 1.25 with a 0 1px 2px black drop shadow, clamped to two lines.
- A vertical column at the top-left on desktop; below `breakpoint-tab` a 3-column grid that hides while a window is open.
