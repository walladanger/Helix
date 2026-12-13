# Taskbar

The floating dock at the bottom of the desktop: Start (the Helix mark), Search, pinned apps with running indicators, a live throughput readout and the clock.

**Source:** `Taskbar` in `src/components/desktop/Taskbar.tsx`. Classes: `hx-taskbar`, `hx-tb-btn` (`is-open`, `is-focused`, `hx-tb-btn--muted`), `hx-tb-btn__dot`, `hx-tb-sep`, `hx-tb-tray`, `hx-tb-readout` (`--clock`, `--usage`), `hx-tb-readout__top`, `hx-tb-readout__sub`.

## The consumer provides
- Pinned apps (Lucide icon + title as the tooltip and accessible name) and which are running / focused.
- The tray: the 22px provider usage ring (`UsageDonut`) at every size, then from `breakpoint-sm` the last output throughput in mono ("53 t/s", or "idle") over a sub-line ("usage", or "notice" when there is an alert). Ring and readout are one button (`hx-tb-readout--usage`, labelled "Provider usage and system status") that opens the tray flyout.
- The clock: time and short date from the viewer's locale.

## Behaviour
- Translucent `color-taskbar` with a 24px backdrop blur, `radius-md`, `shadow-window`; 56px tall on touch, 48px from `breakpoint-md`; centred, max 920px.
- Running app: a 12×2px dot at the bottom, `color-muted`; focused app: `color-ink-14` fill and a `color-accent` dot.
- Clicking a focused app minimises it; clicking anything else opens or focuses it.
- The readout is provider-neutral: throughput comes from whichever model ran last.
