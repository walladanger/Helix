import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseAnthropicUsage, parseGeminiUsage, parseOpenAiUsage } from "./usage.ts";

describe("parseOpenAiUsage", () => {
  it("returns zeros for missing usage", () => {
    assert.deepEqual(parseOpenAiUsage(undefined), {
      inputTokens: 0,
      outputTokens: 0,
      cachedTokens: 0,
      reasoningTokens: 0,
      reportedCostUsd: null,
    });
  });

  it("reads prompt/completion tokens, falling back to input/output", () => {
    const a = parseOpenAiUsage({ prompt_tokens: 100, completion_tokens: 50 });
    assert.equal(a.inputTokens, 100);
    assert.equal(a.outputTokens, 50);
    const b = parseOpenAiUsage({ input_tokens: 120, output_tokens: 60 });
    assert.equal(b.inputTokens, 120);
    assert.equal(b.outputTokens, 60);
  });

  it("reads cached tokens from either field", () => {
    assert.equal(
      parseOpenAiUsage({ prompt_tokens_details: { cached_tokens: 40 } }).cachedTokens,
      40,
    );
    assert.equal(parseOpenAiUsage({ prompt_cache_hit_tokens: 30 }).cachedTokens, 30);
  });

  it("reads reasoning tokens", () => {
    const u = parseOpenAiUsage({
      completion_tokens: 90,
      completion_tokens_details: { reasoning_tokens: 60 },
    });
    assert.equal(u.reasoningTokens, 60);
  });

  it("converts xAI cost ticks and OpenRouter cost to USD", () => {
    assert.equal(parseOpenAiUsage({ cost_in_usd_ticks: 1_500_000_000 }).reportedCostUsd, 0.15);
    assert.equal(parseOpenAiUsage({ cost: 0.0042 }).reportedCostUsd, 0.0042);
  });

  it("ignores negative and non-numeric values", () => {
    const u = parseOpenAiUsage({ prompt_tokens: -5, cost: Number.NaN } as never);
    assert.equal(u.inputTokens, 0);
    assert.equal(u.reportedCostUsd, null);
  });
});

describe("parseAnthropicUsage", () => {
  it("counts cache reads and writes as input, and reads as cached", () => {
    const u = parseAnthropicUsage({
      input_tokens: 10,
      cache_read_input_tokens: 200,
      cache_creation_input_tokens: 30,
      output_tokens: 12,
    });
    assert.equal(u.inputTokens, 240);
    assert.equal(u.cachedTokens, 200);
    assert.equal(u.outputTokens, 12);
    assert.equal(u.reportedCostUsd, null);
  });

  it("handles null fields", () => {
    const u = parseAnthropicUsage({
      input_tokens: 5,
      cache_read_input_tokens: null,
      output_tokens: 1,
    });
    assert.equal(u.inputTokens, 5);
    assert.equal(u.cachedTokens, 0);
  });
});

describe("parseGeminiUsage", () => {
  it("bills thoughts as output and reports them as reasoning", () => {
    const u = parseGeminiUsage({
      promptTokenCount: 20,
      candidatesTokenCount: 30,
      thoughtsTokenCount: 50,
      cachedContentTokenCount: 8,
    });
    assert.deepEqual(u, {
      inputTokens: 20,
      outputTokens: 80,
      cachedTokens: 8,
      reasoningTokens: 50,
      reportedCostUsd: null,
    });
  });
});
