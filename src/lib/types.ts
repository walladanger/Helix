import type { GpuId, ModelPrice } from "./models";
import type { ProviderId } from "./providers";

export type AppId =
  | "dashboard"
  | "telemetry"
  | "bench"
  | "eval"
  | "hardware"
  | "cost"
  | "settings"
  | "recycle";

export type WinState = {
  id: AppId;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
};

export type BenchMetrics = {
  id: string;
  at: number;
  provider: ProviderId;
  /** The model that served the run. */
  model: string;
  /** Set when a provider fallback served a different model than requested. */
  requestedModel?: string;
  promptChars: number;
  outputText: string;
  ttftMs: number;
  tpotMs: number;
  outputTps: number;
  promptTps: number;
  totalMs: number;
  promptTokens: number;
  completionTokens: number;
  cachedTokens: number;
  cacheHitPct: number;
  /** Null when no price is known for the model. */
  costUsd: number | null;
  entropyBpc: number | null;
};

export type QualityScores = {
  at: number;
  provider: ProviderId;
  model: string;
  mmlu: number | null;
  gsm8k: number | null;
  humanEval: number | null;
  perplexityProxy: number | null;
  rag: {
    contextPrecision: number;
    faithfulness: number;
    answerRelevance: number;
  } | null;
  details: { suite: string; passed: number; total: number; notes: string[] };
};

export type ThemePref = "system" | "light" | "dark";

export type Settings = {
  provider: ProviderId;
  model: string;
  gpu: GpuId;
  kwhUsd: number;
  carbonGPerKwh: number;
  theme: ThemePref;
  /** User-entered prices keyed by priceKey(); win over catalog prices. */
  prices: Record<string, ModelPrice>;
};

/** Running totals per provider, fed by bench and eval runs. */
export type ProviderUsage = {
  calls: number;
  inputTokens: number;
  outputTokens: number;
  /** Spend on calls with a known price. */
  costUsd: number;
  /** Calls whose cost could not be priced. */
  unpricedCalls: number;
};

export type HostSnapshot = {
  at: number;
  heapUsed: number | null;
  heapLimit: number | null;
  cores: number;
  deviceMemoryGb: number | null;
  gpuName: string | null;
};
