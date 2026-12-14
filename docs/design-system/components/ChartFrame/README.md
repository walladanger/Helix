# ChartFrame

The well every Helix chart sits in, plus how a chart inside it is drawn: one series in steel for a single model, the categorical series palette when comparing models or providers.

**Source:** chart blocks in `Telemetry.tsx`, `Hardware.tsx` and `Cost.tsx` (Recharts). Classes: `hx-chart` (160px) / `hx-chart--tall` (176px), `hx-chart__empty`, `hx-chart__grid`, `hx-chart__tick`, `hx-chart__tip`, `hx-legend`, series `hx-s1`…`hx-s5`.

## The consumer provides
- Data, and a chart library. Recharts settings that match the source: `CartesianGrid stroke=var(--color-chart-grid) vertical={false}`; axes hidden, or ticks `{ fill: var(--color-muted), fontSize: 11 }`; Tooltip `contentStyle={ background: var(--color-mica), border: 1px solid var(--color-hairline), borderRadius: 8, fontSize: 12 }`.
- An empty-state sentence for too little data: "Run two probes to plot TTFT and throughput."

## One model
- `Area type="monotone"` stroke and fill `color-accent`, fill opacity `opacity-fill-area` (0.12). A limit is a dashed `ReferenceLine` in `color-bad` (`strokeDasharray="4 4"`).

## Several models or providers (addition)
- Colour each model with `color-series-1` … `color-series-5`, assigned in the order models were added, and keep that colour when filters change. Never colour by rank, never by vendor brand colour.
- Always show a legend, and label line ends directly when there are four or fewer series. Legend and label text stays `color-muted` / `color-ink`, never the series colour.
- Five series at most; past that, fold into "Other" or use small multiples. Scatter plots use slots 1–3 only.
- One y-axis. Two measures (TTFT and t/s) are two charts.
- The source plots t/s in `color-ok` and peak VRAM in `color-warn` beside steel. Status colours are reserved for status in comparisons; keep that legacy pairing only in single-model views.
