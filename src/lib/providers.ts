/**
 * Provider catalog. Pure data, safe to import from the browser: it names
 * the environment variables the server reads, never their values.
 *
 * Helix talks to three API families. Every OpenAI-compatible host (xAI,
 * OpenAI, OpenRouter, Groq, or your own endpoint such as Ollama, vLLM or
 * LM Studio) shares one adapter; Anthropic and Gemini use their native APIs.
 */

export type ProviderFamily = "openai" | "anthropic" | "gemini";

export type ProviderId =
  | "xai"
  | "openai"
  | "openrouter"
  | "groq"
  | "custom"
  | "anthropic"
  | "gemini";

export type ProviderInfo = {
  id: ProviderId;
  name: string;
  family: ProviderFamily;
  /** Two-letter mark used by ProviderBadge — never a vendor logo or colour. */
  monogram: string;
  /** Server env var holding the API key. */
  keyEnv: string;
  /** True when the provider can run without a key (local servers). */
  keyOptional?: boolean;
  /** Fixed base URL for OpenAI-compatible presets. */
  baseUrl?: string;
  /** Env var holding the base URL, for the custom endpoint. */
  baseUrlEnv?: string;
  /** Env var listing comma-separated model ids, for the custom endpoint. */
  modelsEnv?: string;
  /** Request field that caps output tokens on this host. */
  maxTokensField?: "max_tokens" | "max_completion_tokens";
};

export const PROVIDERS: readonly ProviderInfo[] = [
  {
    id: "xai",
    name: "xAI",
    family: "openai",
    monogram: "XA",
    keyEnv: "XAI_API_KEY",
    baseUrl: "https://api.x.ai/v1",
  },
  {
    id: "openai",
    name: "OpenAI",
    family: "openai",
    monogram: "OA",
    keyEnv: "OPENAI_API_KEY",
    baseUrl: "https://api.openai.com/v1",
    maxTokensField: "max_completion_tokens",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    family: "openai",
    monogram: "OR",
    keyEnv: "OPENROUTER_API_KEY",
    baseUrl: "https://openrouter.ai/api/v1",
  },
  {
    id: "groq",
    name: "Groq",
    family: "openai",
    monogram: "GQ",
    keyEnv: "GROQ_API_KEY",
    baseUrl: "https://api.groq.com/openai/v1",
  },
  {
    id: "custom",
    name: "Custom endpoint",
    family: "openai",
    monogram: "CU",
    keyEnv: "CUSTOM_OPENAI_API_KEY",
    keyOptional: true,
    baseUrlEnv: "CUSTOM_OPENAI_BASE_URL",
    modelsEnv: "CUSTOM_OPENAI_MODELS",
  },
  {
    id: "anthropic",
    name: "Anthropic",
    family: "anthropic",
    monogram: "AN",
    keyEnv: "ANTHROPIC_API_KEY",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    family: "gemini",
    monogram: "GE",
    keyEnv: "GEMINI_API_KEY",
  },
];

/** The three families the usage donut always shows, in series order. */
export const FAMILIES: readonly { id: ProviderFamily; label: string; series: 1 | 2 | 3 }[] = [
  { id: "openai", label: "OpenAI-compatible", series: 1 },
  { id: "anthropic", label: "Anthropic", series: 2 },
  { id: "gemini", label: "Gemini", series: 3 },
];

export function isProviderId(value: unknown): value is ProviderId {
  return typeof value === "string" && PROVIDERS.some((p) => p.id === value);
}

export function providerMeta(id: ProviderId): ProviderInfo {
  return PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];
}

export function familyOf(id: ProviderId): ProviderFamily {
  return providerMeta(id).family;
}

/** What the server reports about each provider. Never carries a key. */
export type ProviderStatus = {
  id: ProviderId;
  configured: boolean;
  /** Model ids the owner listed in the env (custom endpoint only). */
  envModels: string[];
};
