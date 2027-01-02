# Flyout

A small floating panel that opens above the taskbar: the clock flyout and the System tray flyout.

**Source:** `ClockFlyout` and `TrayFlyout` in `src/components/desktop/Taskbar.tsx`. Classes: `hx-flyout` (256px) / `hx-flyout--wide` (352px, never wider than the screen less 24px), `hx-flyout__clock`, `hx-flyout__date`, `hx-flyout__title`, `hx-flyout__text`, `hx-flyout__meta`, and `hx-link` for Dismiss.

## The consumer provides
- Clock: the time with seconds (`clock` style) and the long date.
- Tray (`hx-flyout--wide`): first "Provider usage" — the 112px `UsageDonut` and its table of calls, tokens and spend per family — then a `color-hairline` rule, then a title ("System"), the current notice or the idle line ("No alerts. Run a probe to fill telemetry."), and the last run's facts in mono — `{provider} · {model} · TTFT 412 ms · 53.4 t/s`.
- A Dismiss link when a notice is showing.

## Rules
- `color-mica`, `radius-md`, `space-4` padding, `shadow-window`; anchored 8px above the taskbar. One flyout open at a time; clicking the desktop closes it.
