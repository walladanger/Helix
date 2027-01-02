# Providers

Helix measures whatever model it is pointed at. A provider is configuration, not identity: the same tiles, charts and copy serve a hosted API, an OpenAI-compatible gateway or a model on your own GPU.

## A provider is data

Every provider has one shape, and the UI renders it with one set of components:

```ts
type Family = "openai" | "anthropic" | "gemini";

type Provider = {
  id: string;            // "xai", "openai", "openrouter", "groq", "custom", "anthropic", "gemini"
  name: string;          // "xAI", "Custom endpoint", "Google Gemini"
  monogram: string;      // two letters: XA, OA, OR, GQ, CU, AN, GE
  family: Family;        // which wire protocol Helix speaks to it
  keyEnv: string;        // server variable holding the key, e.g. "ANTHROPIC_API_KEY"
  keyOptional?: boolean; // true for self-hosted endpoints that take no key
  baseUrlEnv?: string;   // server variable holding the base URL (custom endpoint)
  modelsEnv?: string;    // server variable listing model ids, comma-separated
};

// What the server tells the browser. Never a key, never a URL.
type ProviderStatus = { id: string; configured: boolean; envModels: string[] };

type Model = {
  id: string;            // exactly as the provider spells it
  provider: string;
  price: { inputPerM: number; outputPerM: number; cachedPerM: number | null } | null;
};
```

Nothing in the UI branches on a provider's id. Three families cover every provider:

| family | providers | series |
| --- | --- | --- |
| OpenAI-compatible | xAI, OpenAI, OpenRouter, Groq, and a custom base URL (Ollama, vLLM, LM Studio) | `color-series-1` |
| Anthropic | Anthropic | `color-series-2` |
| Gemini | Google Gemini | `color-series-3` |

The family decides the adapter, never the look. The usage donut groups by family in this fixed order.

## Keys stay on the server

Keys live in server environment variables and never reach the browser. The page asks the server which providers are configured and gets back booleans; requests go through the server, which adds the key. The browser never sends a key or a base URL. Settings shows each provider's variable names in mono ("GEMINI_API_KEY", "CUSTOM_OPENAI_BASE_URL · CUSTOM_OPENAI_API_KEY (optional)") so whoever runs Helix knows what to set.

## Naming a provider on screen

- Use `ProviderBadge`: monogram tile, provider name, ` · `, model id in mono. Every provider looks the same apart from its letters.
- Never use a vendor's logo, brand colour, typeface or tagline, even when only one provider is configured.
- Model ids keep the provider's spelling and case: `grok-4.5`, `claude-sonnet-5-5`, `gemini-3.8-flash`, `llama3.1:70b`.
- In running text, interpolate rather than hard-code: "Stream a prompt against {model}." "Live speed, memory, quality, and cost for {model}."
- When a different model answered than the one asked for (a provider-side fallback), name the one that answered.

## Status

Show a provider's readiness with `hx-status`, always as a word beside a dot:

| status | colour | word | when |
| --- | --- | --- | --- |
| `ready` | `color-ok` | Ready | Its key variable is set |
| `nokey` | `color-warn` | No key | Its key variable is missing |
| `nokey` | `color-warn` | Not set up | It needs a base URL and none is set |
| `local` | `color-muted` | Self-hosted | A self-hosted endpoint, set up, that takes no key |
| `error` | `color-bad` | Error | The last call failed; show the message with `hx-error` |
| `checking` | `color-faint` | Checking… | Waiting for the server's answer |

Errors name the provider and the fix: "Anthropic is not set up on this server. Add ANTHROPIC_API_KEY to the server environment." Upstream errors keep the provider's own message after its name and the HTTP status: "Google Gemini error 404: model not found". Long token-like strings in that message are elided. Never show a key's value.

## When a provider doesn't report something

Different APIs expose different things. Show the gap honestly instead of a zero:

- Missing metric → the tile shows "—" with a hint such as "Not reported by provider".
- Missing log-probs → "{provider} does not return token log-probs, so bits-per-character of the model's own output stands in for perplexity."
- Missing cost in the response → cost from list prices × tokens, labelled "list rates"; no list price → cost "—", "pricing not set", and the price editor in Settings.
- Hardware is always an estimate for hosted APIs: "Hosted APIs do not expose GPU counters."
- Self-hosted models have no invoice: the Cost Ledger shows energy only.
- Thinking models: probes ask for the lowest reasoning effort the provider offers and leave headroom for it, so TTFT stays comparable; say so beside the result.

## Comparing providers

- One colour per model, from `color-series-1`…`5`, fixed by the order models were added — never by rank, never by vendor.
- Every comparison has a legend, and line ends are labelled directly up to four series.
- Five models at most per chart; past that, small multiples or "Other".
- Compare like with like: the same prompt, max tokens and region. Show which in the section title or note.
- Usage across families is the `UsageDonut`: tokens by family, all three always listed.
