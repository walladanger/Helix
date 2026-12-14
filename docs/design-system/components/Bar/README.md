# Bar

A labelled horizontal meter: label left, mono value right, a 6px `color-accent` fill on a `color-ink-10` track.

**Source:** `Bar` in `src/components/apps/shared.tsx`. Classes: `hx-bar__row`, `hx-bar__label`, `hx-bar__value`, `hx-bar__track`, `hx-bar__fill`.

## The consumer provides
- `label` — "SM activity", "Memory-bound", "JS heap", "CPU cores".
- `value` and `max` (default 100) — the fill is `value / max`, clamped to 0–100%.
- `display` — the formatted value shown on the right ("62%", "1.2 GB / 4.0 GB", "—").

## Rules
- Bars stack `space-3` apart. The fill animates its width over 500ms ease-out.
- The fill is always `color-accent`; a bar never changes colour by threshold. Pair it with a `Tile` in a tone when a limit matters.
