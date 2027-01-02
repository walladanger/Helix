# Section

A titled group inside a window: `section-title` heading with an optional action on the right, content `space-3` below.

**Source:** `Section` in `src/components/apps/shared.tsx`. Classes: `hx-section`, `hx-section__head`, `hx-section__title`.

## The consumer provides
- `title` — a noun phrase in sentence case: "Latency across runs", "Memory & hardware", "Run a slice".
- `action` (optional) — a compact `ghost` or `quiet` button.
- `children` — tiles, a chart frame, bars, rows, or a note.

## Rules
- Sections stack `space-5` apart (`hx-stack`). Two sections may sit side by side from `breakpoint-md` up.
- No borders, no cards around a section; grouping comes from the heading and spacing alone.
