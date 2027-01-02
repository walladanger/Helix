# Tile

A single measured value: an uppercase label, a mono figure, and an optional hint. The workhorse of every Helix window.

**Source:** `Tile` in `src/components/apps/shared.tsx`. Classes: `hx-tile`, `hx-tile__label`, `hx-tile__value`, `hx-tile__hint`, tones `hx-tone-ok|warn|bad`.

## The consumer provides
- `label` — a short metric name, written normally and uppercased by CSS: "TTFT", "Peak VRAM", "Cache hit", "$ / 1K tok".
- `value` — the formatted figure with its unit: "412 ms", "53.4 t/s", "74.25 GB", "$0.0004", "62%". No value yet → an em dash "—", never 0 or "N/A".
- `hint` (optional) — what the number means or where it came from: "Request → first token", "H100 80GB · estimate", "512+80 tok".
- `tone` (optional) — `ok` / `warn` / `bad` colours the value only. Use it for a threshold that has a meaning (TTFT under 800 ms is ok, over is warn; peak VRAM over budget is bad), never to decorate.

## Rules
- Tiles live in 2-column grids that become 4 columns from `breakpoint-md`, `space-2` apart.
- The value is `metric` (mono 20px, tabular). Long values truncate with an ellipsis rather than wrap.
- A provider that doesn't report a metric shows "—" and a hint that says why ("not reported by {provider}").
- `color-faint` hints fail AA contrast at 12px (a source pair, kept): keep the information needed to read the number in the label or value, not the hint.
