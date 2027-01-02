# Window

The draggable app window: a 40px title bar (app icon, title, minimise / maximise / close) over a scrolling body in `color-mica`.

**Source:** `WindowFrame` and `CaptionBtn` in `src/components/desktop/Window.tsx`. Classes: `hx-window`, `is-focused`, `hx-window--max`, `hx-window__bar`, `hx-window__title`, `hx-window__captions`, `hx-caption`, `hx-caption--close`, `hx-window__body`, and `hx-pane` for the body padding.

## The consumer provides
- The app's Lucide icon (14px, `color-muted`) and title.
- The body: usually `hx-pane hx-stack` with an `AppHeader` first.
- Position, size and z-order (the source keeps them in a zustand store), and the drag / resize / focus behaviour.

## Behaviour
- Focused window: title bar `color-mica-2`; unfocused: `color-mica`. That is the only focus cue — keep it.
- Caption buttons are 44px wide; hover `color-ink-10`, except Close, which fills `color-bad` with its icon in `color-bad-fg` (6.4:1 Dark, 5.5:1 Light; the source drew `color-ink` there at 2.6:1).
- Double-click the bar to maximise. Maximised, or below `breakpoint-tab`, the window fills the desktop with no radius. A 16px resize grip sits bottom-right from `breakpoint-tab` up.
- Elevation is always `shadow-window`; windows never nest.
