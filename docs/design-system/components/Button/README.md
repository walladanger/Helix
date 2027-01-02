# Button

The one push button in Helix: `primary` for the window's main action, `ghost` for secondary actions and presets, `quiet` for tertiary links between apps.

**Source:** `src/components/ui/button.tsx` (classes hand-written from it in `helix.css`: `hx-btn` + `hx-btn--primary|ghost|quiet`).

## Use it when
- `primary` — the thing the window exists to do: "Quick probe", "Run bench". At most one per window.
- `ghost` — secondary actions and prompt presets: "Bench Lab", "Run evals", "Latency", "Run" in a suite row.
- `quiet` — hops to another app: "Hardware", "Cost ledger".

## The consumer provides
- A label: sentence case, verb first, 1–3 words ("Run bench", "Clear history"). Running state swaps the label for the gerund with an ellipsis character: "Probing…", "Streaming…", "Running…", and sets `disabled`.
- `variant` (default `primary`), any native button props. `type` defaults to `button`.
- `hx-btn--compact` (40px) when it sits in a row of buttons or a list row; the default is 44px, the touch-target floor.

## Behaviour
- Press: scales to 0.96 over 150ms ease-out. Disabled: `opacity-disabled` (0.4) and a not-allowed cursor.
- Primary hover lightens the fill from `color-accent` to `color-ink`; the label stays `color-accent-fg`.
- Focus: 2px solid `color-focus-ring` with a 2px offset (addition — the source relies on the browser default).

## Don't
- Don't colour a button by provider or status — no green "Run", no red "Clear". Destructive actions stay `ghost`.
- Don't add icons to labels; the source never does.
