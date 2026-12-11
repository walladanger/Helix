import type { TokenUsage } from "../models.ts";

/** Usage object on OpenAI-compatible responses (xAI, OpenAI, OpenRouter, Groq, Ollama…). */
export type OpenAiUsageBlob = {
  prompt_tokens?: number;
  completion_tokens?: number;
  input_tokens?: number;
  output_tokens?: number;
  prompt_tokens_details?: { cached_tokens?: number } | null;
  completion_tokens_details?: { reasoning_tokens?: number } | null;
  prompt_cache_hit_tokens?: number;
  /** xAI: billed cost in 1e-10 USD ticks. */
  cost_in_usd_ticks?: number;
  /** OpenRouter usage accounting: billed cost in USD credits. */
  cost?: number;
};

export function parseOpenAiUsage(raw: OpenAiUsageBlob | null | undefined): TokenUsage {
  const inputTokens = num(raw?.prompt_tokens ?? raw?.input_tokens);
  const outputTokens = num(raw?.completion_tokens ?? raw?.output_tokens);
  const cachedTokens = num(
    raw?.prompt_tokens_details?.cached_tokens ?? raw?.prompt_cache_hit_tokens,
  );
  const reasoningTokens = num(raw?.completion_tokens_details?.reasoning_tokens);
  let reportedCostUsd: number | null = null;
  if (isNum(raw?.cost_in_usd_ticks)) reportedCostUsd = raw.cost_in_usd_ticks / 1e10;
  else if (isNum(raw?.cost)) reportedCostUsd = raw.cost;
  return { inputTokens, outputTokens, cachedTokens, reasoningTokens, reportedCostUsd };
}

/** Usage on an Anthropic Messages response. Input excludes cache reads and writes. */
export type AnthropicUsageBlob = {
  input_tokens?: number | null;
  output_tokens?: number | null;
  cache_read_input_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
};

export function parseAnthropicUsage(raw: AnthropicUsageBlob | null | undefined): TokenUsage {
  const cacheRead = num(raw?.cache_read_input_tokens);
  const inputTokens =
    num(raw?.input_tokens) + cacheRead + num(raw?.cache_creation_input_tokens);
  return {
    inputTokens,
    outputTokens: num(raw?.output_tokens),
    cachedTokens: cacheRead,
    // Not itemised without a beta header; thinking is folded into output_tokens.
    reasoningTokens: 0,
    reportedCostUsd: null,
  };
}

/** `usageMetadata` on a Gemini response. Thinking tokens bill as output. */
export type GeminiUsageBlob = {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  thoughtsTokenCount?: number;
  cachedContentTokenCount?: number;
};

export function parseGeminiUsage(raw: GeminiUsageBlob | null | undefined): TokenUsage {
  return {
    inputTokens: num(raw?.promptTokenCount),
    outputTokens: num(raw?.candidatesTokenCount) + num(raw?.thoughtsTokenCount),
    cachedTokens: num(raw?.cachedContentTokenCount),
    reasoningTokens: num(raw?.thoughtsTokenCount),
    reportedCostUsd: null,
  };
}

function isNum(n: unknown): n is number {
  return typeof n === "number" && Number.isFinite(n);
}

function num(n: unknown): number {
  return isNum(n) && n > 0 ? n : 0;
}
