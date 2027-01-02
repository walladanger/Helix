# KvPageMap

A row of 12px cells, one per KV-cache page: occupied pages in `color-accent-80`, alignment waste in `color-warn-70`, with a note that names both colours.

**Source:** "Paged KV map" in `src/components/apps/Hardware.tsx`. Classes: `hx-kvmap`, `hx-kvmap__cell`, `is-waste`.

## The consumer provides
- The page count (the source clamps to 8–48 cells) and how many trailing cells are waste.
- A `Note` that explains the colours in words — "Steel cells are occupied KV pages. Amber is alignment waste from 2 MB paging." — so the map never relies on colour alone.

## Rules
- Cells are `radius-cell` (2px), `space-1` apart, wrapping. No hover, no labels on cells.
- It is an estimate for any provider: say so in the section title or note.
