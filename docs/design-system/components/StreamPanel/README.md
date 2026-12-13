# StreamPanel

A mono well that shows a model's output token by token, then holds the final text.

**Source:** the "Stream" block in `src/components/apps/Bench.tsx`. Classes: `hx-stream`, `hx-scroll`, `hx-caret` (addition).

## The consumer provides
- The streamed text, appended as tokens arrive. Show it raw: no markdown rendering, so what the provider sent is what the user sees.
- Placeholder text in the same well and colour: "Output appears here." when idle; "Waiting for first token…" between the request and the first token.

## Rules
- `stream` type (mono 12px, leading 1.625) in `color-ink-90` on `color-dusk`; max height 160px, then it scrolls with the thin Helix scrollbar.
- The caret is an addition for live streams; remove it when the stream ends.
