import type { ProviderId } from "./providers.ts";

/** USD per million tokens. `cachedPerM` null = not published; cached input bills at the input rate. */
export type ModelPrice = {
  inputPerM: number;
  outputPerM: number;
  cachedPerM: number | null;
};

export type CatalogModel = {
  provider: ProviderId;
  id: string;
  label: string;
  /** Null when Helix has no verified list price — set one in Settings. */
  price: ModelPrice | null;
  context: number | null;
};

/**
 * Suggested models. Only ids and prices Helix can vouch for are listed;
 * any other id works too (type it in Settings or load the provider's live
 * list), and its price stays "not set" until you enter one.
 */
export const MODELS: readonly CatalogModel[] = [
  {
    provider: "xai",
    id: "grok-4.5",
    label: "Grok 4.5",
    price: { inputPerM: 2, outputPerM: 6, cachedPerM: 0.5 },
    context: 500_000,
  },
  {
    provider: "xai",
    id: "grok-4.7",
    label: "Grok 4.7",
    price: { inputPerM: 2, outputPerM: 6, cachedPerM: 0.5 },
    context: 500_000,
  },
  {
    provider: "anthropic",
    id: "claude-opus-5-5",
    label: "Claude Opus 5.5",
    price: { inputPerM: 4, outputPerM: 20, cachedPerM: 0.2 },
    context: 1_000_000,
  },
  {
    provider: "anthropic",
    id: "claude-sonnet-5-5",
    label: "Claude Sonnet 5.5",
    price: { inputPerM: 2, outputPerM: 10, cachedPerM: 0.1 },
    context: 1_000_000,
  },
  {
    provider: "anthropic",
    id: "claude-haiku-5-5",
    label: "Claude Haiku 5.5",
    // Rates for prompts up to 100K tokens; Helix prompts stay far below that.
    price: { inputPerM: 0.1, outputPerM: 0.5, cachedPerM: null },
    context: 1_000_000,
  },
  {
    provider: "gemini",
    id: "gemini-3.8-flash",
    label: "Gemini 3.8 Flash",
    price: null,
    context: null,
  },
];

export type ModelRef = { provider: ProviderId; model: string };

export const DEFAULT_MODEL: ModelRef = { provider: "xai", model: "grok-4.5" };

/** Model ids are opaque to Helix: allow anything printable up to 200 chars. */
export function isValidModelId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 200 &&
    /^[\x21-\x7e]+$/.test(value)
  );
}

export function catalogModel(provider: ProviderId, id: string): CatalogModel | undefined {
  return MODELS.find((m) => m.provider === provider && m.id === id);
}

export function modelsFor(provider: ProviderId): CatalogModel[] {
  return MODELS.filter((m) => m.provider === provider);
}

export function modelLabel(ref: ModelRef): string {
  return catalogModel(ref.provider, ref.model)?.label ?? ref.model;
}

/** Key for user-entered price overrides. */
export function priceKey(ref: ModelRef): string {
  return `${ref.provider}|${ref.model}`;
}

export function isValidPrice(value: unknown): value is ModelPrice {
  if (!value || typeof value !== "object") return false;
  const p = value as Record<string, unknown>;
  const ok = (n: unknown) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n < 10_000;
  return ok(p.inputPerM) && ok(p.outputPerM) && (p.cachedPerM === null || ok(p.cachedPerM));
}

/** A user override wins over the catalog; null means pricing is not set. */
export function resolvePrice(
  ref: ModelRef,
  overrides: Record<string, ModelPrice> = {},
): ModelPrice | null {
  return overrides[priceKey(ref)] ?? catalogModel(ref.provider, ref.model)?.price ?? null;
}

export type TokenUsage = {
  inputTokens: number;
  outputTokens: number;
  /** Portion of inputTokens served from the provider's prompt cache. */
  cachedTokens: number;
  /** Portion of outputTokens spent on hidden reasoning, when the provider reports it. */
  reasoningTokens: number;
  /** Cost the provider reported for this call, in USD, when it reports one. */
  reportedCostUsd: number | null;
};

/** Provider-reported cost first, then list price; null when neither is known. */
export function costUsd(usage: TokenUsage, price: ModelPrice | null): number | null {
  if (usage.reportedCostUsd != null) return usage.reportedCostUsd;
  if (!price) return null;
  const cached = Math.min(usage.cachedTokens, usage.inputTokens);
  const billedIn = Math.max(0, usage.inputTokens - cached);
  return (
    (billedIn / 1e6) * price.inputPerM +
    (cached / 1e6) * (price.cachedPerM ?? price.inputPerM) +
    (usage.outputTokens / 1e6) * price.outputPerM
  );
}

export const GPU_PROFILES = [
  { id: "h100", name: "H100 80GB", vramGB: 80, tdpW: 700, bandwidthTBps: 3.35, smCount: 132 },
  { id: "h200", name: "H200 141GB", vramGB: 141, tdpW: 700, bandwidthTBps: 4.8, smCount: 132 },
  { id: "b200", name: "B200 192GB", vramGB: 192, tdpW: 1000, bandwidthTBps: 8.0, smCount: 148 },
  { id: "a100", name: "A100 80GB", vramGB: 80, tdpW: 400, bandwidthTBps: 2.039, smCount: 108 },
  { id: "4090", name: "RTX 4090 24GB", vramGB: 24, tdpW: 450, bandwidthTBps: 1.008, smCount: 128 },
  { id: "5090", name: "RTX 5090 32GB", vramGB: 32, tdpW: 575, bandwidthTBps: 1.792, smCount: 170 },
] as const;

export type GpuId = (typeof GPU_PROFILES)[number]["id"];

export function gpuMeta(id: string) {
  return GPU_PROFILES.find((g) => g.id === id) ?? GPU_PROFILES[0];
}

/**
 * Serving-side transformer estimates. Hosted model internals are not
 * public; these are labeled as estimates and used only for KV / VRAM math.
 */
export const SERVING_ARCH = {
  nLayers: 64,
  nKvHeads: 8,
  headDim: 128,
  hiddenSize: 8192,
  bytes: 2,
  weightGB: 72,
  label: "Estimated MoE serving profile (GQA)",
};
