# Field

Helix's form controls: text and number inputs, native selects, the prompt textarea, the range slider and the Start search box. All are wells in `color-dusk` with a 1px `color-ink-10` ring.

**Source:** repeated inline in `Settings.tsx`, `Bench.tsx`, `Hardware.tsx` and `StartMenu.tsx` (extracted here as one family). Classes: `hx-input`, `hx-input--mono`, `hx-select`, `hx-textarea`, `hx-range`, `hx-search`, labels `hx-field-label` / `hx-field-label--sm`.

## The consumer provides
- A visible label above the control (14px `color-muted`, or 12px medium for compact forms like Bench's "Prompt"), `space-1.5` above it. Units go in the label: "Electricity ($/kWh)", "Grid carbon (g CO₂ / kWh)".
- Numeric inputs use `hx-input--mono`. Range sliders show their current value on the right of the label row in mono `color-ink`.

## Rules
- Height `size-control` (44px), `radius-sm`; the textarea uses `radius-md` and `leading-relaxed`.
- The textarea's focus ring is `color-accent-70`, raised from the source's 50% so it reaches 3:1 in Light (3.6:1; 6.2:1 Dark). Inputs and selects also take the 2px `color-focus-ring` outline on keyboard focus (addition).
- Selects stay native. For model choice use `ModelPicker`, which groups options by provider.
