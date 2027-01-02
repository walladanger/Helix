# ProviderBadge

**Addition (provider-agnostic).** Names a provider and model the same way for every vendor: a two-letter monogram tile, the provider's name, and the model id in mono. With it, `ProviderStatus` says whether the provider can be called.

Not in the source, which only ever showed one vendor's model id as plain text. Built from source parts: the monogram is a small `hx-icontile` (`color-ink-10`, `radius-xs`), the id uses `stream` mono, the status dot copies the taskbar running dot. Classes: `hx-provider`, `hx-provider__mono` (`--lg`), `hx-provider__sep`, `hx-provider__model`, `hx-status` (`--ready|--nokey|--error|--checking`), `hx-status__dot`.

## The consumer provides
- `provider` — `{ id, name, monogram }`. Helix sets each monogram in its provider list: xAI XA, OpenAI OA, OpenRouter OR, Groq GQ, Custom endpoint CU, Anthropic AN, Google Gemini GE.
- `model` — the id exactly as the provider spells it (`grok-4.5`, `claude-sonnet-5-5`, `gemini-3.8-flash`, `llama3.1:70b`).
- `status` (optional) — `ready`, `nokey`, `error`, `local` or `checking`. Each always shows its word: "Ready", "No key", "Error", "Self-hosted", "Checking…". A provider that needs a base URL and has none reads "Not set up" with the `nokey` colour.

## Rules
- Never use a vendor's logo, brand colour or typeface. Every provider looks identical except for its letters; identity in charts comes from the series palette, assigned by order.
- Separator between provider and model is a middle dot with spaces (" · "), as everywhere in Helix.
- Status reuses the status colours with a word beside them: `color-ok` ready, `color-warn` no key or not set up, `color-bad` error, `color-muted` self-hosted, `color-faint` checking (while the server is asked which keys are set).
- Status comes from the server: it reports only whether each provider's environment variables are set, never a value.
