# ModelPicker

**Addition (provider-agnostic).** The Settings sections for choosing what Helix measures: one row per provider with the environment variables it reads and its status; a native model select grouped by provider; a free model id field with "Load models"; and a price editor.

Replaces the source's single-vendor model select in `src/components/apps/Settings.tsx`, keeping its option format ("{label} · ${in}/${out} per 1M") and its field styling. Built from `Section`, `SuiteRow` (`hx-provider-card`), `ProviderBadge`, `Field` and `Button`. Source: `src/components/apps/Settings.tsx` and `src/components/apps/ModelPicker.tsx`.

## The consumer provides
- Providers, each `{ id, name, monogram, family, keyEnv, keyOptional?, baseUrlEnv? }`, and from the server `{ id, configured, envModels }` per provider. Three families cover every provider: OpenAI-compatible (xAI, OpenAI, OpenRouter, Groq and a custom base URL such as Ollama, vLLM or LM Studio), Anthropic and Gemini.
- The selected `{ provider, model }` and any saved prices.
- Prices where known. Unknown price → "pricing not set" in the option, and cost shows "—" until the user enters rates.

## Rules
- Provider rows: `hx-provider-card` with a large monogram, the name, the environment variable names in mono `color-muted` (`hx-provider-card__env`: "CUSTOM_OPENAI_BASE_URL · CUSTOM_OPENAI_API_KEY (optional)"), the family in `color-faint`, and the status on the right. No "Add key" button: keys are set on the server, never typed into the page.
- Secrets never reach the browser. Show variable names, never values.
- One `<optgroup>` per provider, labelled with its name and " (not set up)" when its variables are missing; options read "{model id} · $in/$out per 1M" or "{model id} · pricing not set". A provider with no known models shows one disabled option, "Type a model id below".
- Below the select: "Model id at {provider}" (mono input) beside a ghost "Load models" button, disabled until the provider is set up. Loaded models join the list: "12 models from OpenRouter added to the list."
- Price editor: "Price for {model}: list price | your rates | pricing not set", then Input, Output and Cached $/1M (cached defaults to "= input"), "Save price", and "Use list price" or "Clear price" once overridden.
- The order providers are listed in fixes their series colour in comparison charts.
