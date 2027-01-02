# Charts

Helix charts are small, quiet and inside a well. The source draws them with Recharts; the rules below apply to any library.

## The well

Every chart sits in `ChartFrame`: `color-ink-5` fill, `radius-md`, `space-2` padding, 160px tall (176px for the Hardware KV chart). With too little data the well holds one centred sentence in `color-faint`: "Run two probes to plot TTFT and throughput." "Two or more benches plot cumulative spend."

## Marks and chrome

- Gridlines: horizontal only, `color-chart-grid` (6% ink). No vertical grid, no chart border.
- Axes: hidden on the small telemetry and cost charts; where shown, ticks in `color-muted` at 11px with units ("8k", "60 GB").
- Lines: 2px, `type="monotone"`, no dots. Areas: the line's colour at `opacity-fill-area` (0.12).
- Limits: a dashed reference line (`4 4`) in `color-bad` — the VRAM budget.
- Tooltip: `color-mica`, 1px `color-hairline` border, `radius-sm` (8px), 12px text; the label names the run ("Run 6").

## Colour by job

| job | colour |
| --- | --- |
| one model, one measure | `color-accent` |
| several models or providers | `color-series-1` … `color-series-5`, in the order models were added |
| provider families (usage donut) | `color-series-1` OpenAI-compatible, `-2` Anthropic, `-3` Gemini |
| a limit or budget | `color-bad`, dashed |
| status of a value | the Tile's `tone`, not the chart |

The source pairs steel with `color-ok` (t/s) and `color-warn` (peak VRAM) in single-model charts. Keep that only there; in comparisons the status colours stay reserved for status.

The series palette has a value for each theme. In Dark it is validated on `color-ink-5` over `color-mica` and on `color-mica` itself: lightness band, chroma floor, colour-blind separation between neighbours and 3:1 contrast (4.8–6.4:1) all pass. Slots 1–3 also pass every pair, so scatter plots and the usage donut stop at three series; line and bar charts may use all five. In Light the same hues are tuned for white, but only slot 1 reaches 3:1 (4.1:1; the others 2.0–2.9:1), so in Light every chart keeps its legend and direct labels, and the values a reader needs are also in text.

## Labels and legends

- Two or more series: always a legend above the chart (`hx-legend`, 12px `color-muted`, a 12×2px swatch per series).
- Four or fewer: also label each line's end directly with its model id.
- Text never takes a series colour; colour sits only on the mark and the swatch.

## Don't

- Two y-axes. TTFT and throughput are two charts.
- A sixth generated colour. Fold extra models into "Other" or use small multiples.
- Vendor brand colours for vendor series.
