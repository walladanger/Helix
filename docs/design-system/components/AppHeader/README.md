# AppHeader

The heading block at the top of every app window: an `app-title` h2, a one-line `color-muted` subtitle, and optional actions aligned to the bottom-right.

**Source:** repeated inline in every file under `src/components/apps/` (`<h2 class="text-lg font-semibold tracking-tight">` + `<p class="mt-0.5 text-sm text-muted">`). Classes: `hx-apphead`, `hx-apphead__title`, `hx-apphead__sub`.

## The consumer provides
- `title` — the app's job in plain words: "LLM telemetry", "Bench Lab", "Cost Ledger".
- `subtitle` — one sentence saying what is measured and against what. Interpolate the active model and provider; never hard-code a vendor: "Live speed, memory, quality, and cost for {model}", "Stream a prompt against {model}. TTFT, TPOT, and t/s are measured on the server."
- `actions` (optional) — at most one `primary` button plus one `ghost`.

## Rules
- One per window, first thing in the body, inside `space-4` padding; the next section sits `space-5` below.
- The window's title bar already names the app, so the h2 may differ from it ("Telemetry" in the bar, "LLM telemetry" in the body).
