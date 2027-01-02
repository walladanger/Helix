# UsageDonut

**Addition (provider usage).** A donut that shows how this device's tokens split across the three provider families — OpenAI-compatible, Anthropic and Gemini — with a legend that always lists all three, even at 0%. It is on screen at all times: docked on the desktop from `breakpoint-lg`, and as a ring in the taskbar tray at every size.

Source: `src/components/usage/UsageDonut.tsx` (`UsageDonut`, `UsageMiniRing`, `UsageTable`) and the `UsageWidget` in `src/components/desktop/Desktop.tsx`. Classes: `hx-usage` (`__ring`, `__track`, `__arc`, `__center`, `__total`, `__unit`, `__legend`, `__item`, `__swatch`, `__label`, `__pct`, `__foot`), `hx-usage-widget` (`__head`, `__title`, `__sub`) and `hx-usage-table`.

## Three placements
- **Docked widget** (`hx-usage-widget`, `size-usage-widget` wide, top-right of the desktop) from 1024px up. Title "Provider usage", sub "tokens, this device", the 88px donut, then a mono footer: "31 calls · $0.0412+". Windows keep to the space beside it, so it is never covered.
- **Taskbar ring** — a 22px ring (4px stroke) in the tray, before the clock, at every size. Below 1024px it is how usage stays visible.
- **Tray flyout** — the 112px donut plus `UsageTable`: Family, Calls, Tokens, Spend.

## The consumer provides
- Usage per family: `{ family, label, series, calls, tokens, costUsd, unpricedCalls }`, in the fixed order OpenAI-compatible, Anthropic, Gemini. Helix records it from each call's reported usage and keeps it on the device.

## Rules
- Families take `color-series-1`, `-2` and `-3` in that fixed order — never a vendor's brand colour. These three slots pass every pairwise colour-blind check.
- Slice size is the token share. Arcs start at 12 o'clock, run clockwise, and leave a 2px gap between slices (1.5px on the taskbar ring); the empty track is `color-hairline`.
- The centre shows the total in `readout` mono with "tokens" under it in `color-muted`. No calls yet → "0", an empty track, and every legend row at "0%".
- Spend lives only in the table and the widget footer, never in the legend. A family with calls but no price reads "pricing not set"; a family with some unpriced calls gets a "+" after its spend; no calls reads "—".
- The ring is `role="img"` with a sentence for its label: "Provider usage by tokens: OpenAI-compatible 58%, Anthropic 29%, Google Gemini 13%." Colour is never the only carrier: each slice has a named, numbered legend row.
- In Light the series colours fall below 3:1 against white (slot 1 reaches 4.1:1), so the legend's words and percentages carry the values; never remove the legend.
