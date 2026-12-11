import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  catalogModel,
  costUsd,
  DEFAULT_MODEL,
  GPU_PROFILES,
  gpuMeta,
  isValidModelId,
  isValidPrice,
  MODELS,
  modelLabel,
  modelsFor,
  priceKey,
  resolvePrice,
  SERVING_ARCH,
  type TokenUsage,
} from "./models.ts";
import { isProviderId } from "./providers.ts";

const usage = (u: Partial<TokenUsage>): TokenUsage => ({
  inputTokens: 0,
  outputTokens: 0,
  cachedTokens: 0,
  reasoningTokens: 0,
  reportedCostUsd: null,
  ...u,
});

describe("model catalog", () => {
  test("every entry belongs to a known provider and (provider, id) is unique", () => {
    const keys = new Set<string>();
    for (const m of MODELS) {
      assert.ok(isProviderId(m.provider), `${m.id} has unknown provider`);
      keys.add(priceKey({ provider: m.provider, model: m.id }));
    }
    assert.equal(keys.size, MODELS.length);
  });

  test("DEFAULT_MODEL is in the catalog", () => {
    assert.ok(catalogModel(DEFAULT_MODEL.provider, DEFAULT_MODEL.model));
  });

  test("modelsFor and catalogModel find entries by provider", () => {
    assert.ok(modelsFor("anthropic").every((m) => m.provider === "anthropic"));
    assert.equal(catalogModel("anthropic", "grok-4.5"), undefined);
  });

  test("modelLabel falls back to the raw id", () => {
    assert.equal(modelLabel({ provider: "xai", model: "grok-4.5" }), "Grok 4.5");
    assert.equal(modelLabel({ provider: "custom", model: "llama3.1:70b" }), "llama3.1:70b");
  });
});

describe("isValidModelId", () => {
  test("accepts provider-style ids", () => {
    for (const id of [
      "grok-4.5",
      "llama3.1:70b",
      "meta-llama/llama-4",
      "models/gemini-3.8-flash",
    ]) {
      assert.equal(isValidModelId(id), true, id);
    }
  });
  test("rejects empty, spaced, control and oversized ids", () => {
    for (const id of ["", "two words", "bad\nid", "x".repeat(201), 42, null]) {
      assert.equal(isValidModelId(id), false, String(id));
    }
  });
});

describe("pricing", () => {
  test("isValidPrice checks every rate", () => {
    assert.equal(isValidPrice({ inputPerM: 1, outputPerM: 2, cachedPerM: null }), true);
    assert.equal(isValidPrice({ inputPerM: -1, outputPerM: 2, cachedPerM: null }), false);
    assert.equal(isValidPrice({ inputPerM: 1, outputPerM: "2", cachedPerM: null }), false);
    assert.equal(isValidPrice({ inputPerM: 1, outputPerM: 2 }), false);
    assert.equal(isValidPrice(null), false);
  });

  test("a user override wins over the catalog; unknown models have no price", () => {
    const ref = { provider: "xai" as const, model: "grok-4.5" };
    const mine = { inputPerM: 1, outputPerM: 1, cachedPerM: null };
    assert.deepEqual(resolvePrice(ref), { inputPerM: 2, outputPerM: 6, cachedPerM: 0.5 });
    assert.equal(resolvePrice(ref, { [priceKey(ref)]: mine }), mine);
    assert.equal(resolvePrice({ provider: "groq", model: "anything" }), null);
  });

  test("costUsd prefers the provider's billed amount", () => {
    assert.equal(costUsd(usage({ inputTokens: 1e6, reportedCostUsd: 0.15 }), null), 0.15);
  });

  test("costUsd bills cached input at the cached rate", () => {
    const price = { inputPerM: 2, outputPerM: 6, cachedPerM: 0.5 };
    const c = costUsd(usage({ inputTokens: 1e6, cachedTokens: 2e5, outputTokens: 2e6 }), price);
    assert.equal(c, 0.8 * 2 + 0.2 * 0.5 + 2 * 6);
  });

  test("costUsd bills cached input at the input rate when no cached rate is set", () => {
    const price = { inputPerM: 1, outputPerM: 0, cachedPerM: null };
    assert.equal(costUsd(usage({ inputTokens: 1e6, cachedTokens: 5e5 }), price), 1);
  });

  test("costUsd never bills negative input and is null without a price", () => {
    const price = { inputPerM: 2, outputPerM: 6, cachedPerM: 0.5 };
    assert.equal(costUsd(usage({ inputTokens: 100, cachedTokens: 200 }), price), (100 / 1e6) * 0.5);
    assert.equal(costUsd(usage({ inputTokens: 100 }), null), null);
  });
});

describe("hardware profiles", () => {
  test("gpuMeta returns exact entries and falls back to the first", () => {
    for (const gpu of GPU_PROFILES) assert.equal(gpuMeta(gpu.id), gpu);
    assert.equal(gpuMeta("unknown-gpu"), GPU_PROFILES[0]);
  });

  test("GPU ids are unique", () => {
    assert.equal(new Set(GPU_PROFILES.map((g) => g.id)).size, GPU_PROFILES.length);
  });

  test("SERVING_ARCH shape and values", () => {
    assert.deepEqual(SERVING_ARCH, {
      nLayers: 64,
      nKvHeads: 8,
      headDim: 128,
      hiddenSize: 8192,
      bytes: 2,
      weightGB: 72,
      label: "Estimated MoE serving profile (GQA)",
    });
  });
});
