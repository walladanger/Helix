import type { TokenUsage } from "../models.ts";
import type { ProviderId } from "../providers.ts";

export type ChatRequest = {
  provider: ProviderId;
  model: string;
  system: string;
  prompt: string;
  /** Visible output tokens the caller wants at most. */
  maxTokens: number;
  signal?: AbortSignal;
};

/** One normalized event stream for every provider family. */
export type ChatEvent =
  /** The model that actually serves the request (can differ after a fallback). */
  | { type: "start"; model: string }
  | { type: "text"; text: string }
  /** The provider handed the request to another model mid-call. */
  | { type: "fallback"; from: string; to: string }
  | { type: "end"; usage: TokenUsage; stopReason: string | null };

/** A failure worth showing the person running the probe. */
export class ProviderError extends Error {
  readonly status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.name = "ProviderError";
    this.status = status;
  }
}

/**
 * Turn an upstream error body into one short, safe line: prefer the API's
 * own message, cap the length, and mask anything shaped like a credential.
 */
export function upstreamMessage(providerName: string, status: number, body: string): string {
  let detail = body.trim();
  try {
    const parsed = JSON.parse(body) as {
      error?: { message?: unknown } | string;
      message?: unknown;
    };
    const candidate =
      typeof parsed.error === "string"
        ? parsed.error
        : typeof parsed.error?.message === "string"
          ? parsed.error.message
          : typeof parsed.message === "string"
            ? parsed.message
            : null;
    if (candidate) detail = candidate;
  } catch {
    /* not JSON — keep the raw text */
  }
  detail = detail.replace(/[A-Za-z0-9_\-.]{28,}/g, "…").slice(0, 180);
  return `${providerName} error ${status}${detail ? `: ${detail}` : ""}`;
}

export function emptyUsage(): TokenUsage {
  return {
    inputTokens: 0,
    outputTokens: 0,
    cachedTokens: 0,
    reasoningTokens: 0,
    reportedCostUsd: null,
  };
}
