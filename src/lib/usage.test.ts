import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { donutArcs, usageByFamily } from "./usage.ts";
import type { ProviderUsage } from "./types.ts";

function u(calls: number, input: number, output: number, cost = 0, unpriced = 0): ProviderUsage {
  return {
    calls,
    inputTokens: input,
    outputTokens: output,
    costUsd: cost,
    unpricedCalls: unpriced,
  };
}

describe("usageByFamily", () => {
  it("always returns all three families in series order", () => {
    const rows = usageByFamily({});
    assert.deepEqual(
      rows.map((r) => [r.family, r.series, r.share]),
      [
        ["openai", 1, 0],
        ["anthropic", 2, 0],
        ["gemini", 3, 0],
      ],
    );
  });

  it("rolls OpenAI-compatible presets up into one family", () => {
    const rows = usageByFamily({
      xai: u(2, 100, 50, 0.01),
      groq: u(1, 30, 20, 0, 1),
      custom: u(1, 0, 0, 0, 1),
      anthropic: u(1, 200, 100, 0.02),
    });
    const [oa, an, ge] = rows;
    assert.equal(oa.calls, 4);
    assert.equal(oa.tokens, 200);
    assert.equal(oa.unpricedCalls, 2);
    assert.equal(oa.costUsd, 0.01);
    assert.equal(an.tokens, 300);
    assert.equal(ge.tokens, 0);
    assert.equal(oa.share + an.share + ge.share, 1);
    assert.equal(an.share, 0.6);
  });
});

describe("donutArcs", () => {
  it("skips empty slices and lays the rest end to end", () => {
    const rows = usageByFamily({ xai: u(1, 30, 0), gemini: u(1, 70, 0) });
    const arcs = donutArcs(rows, 100, 2);
    assert.equal(arcs.length, 2);
    assert.deepEqual(arcs[0], { series: 1, length: 28, offset: -0 });
    assert.deepEqual(arcs[1], { series: 3, length: 68, offset: -30 });
  });

  it("draws a single slice as a full ring with no gap", () => {
    const arcs = donutArcs(usageByFamily({ anthropic: u(1, 5, 5) }), 100, 2);
    assert.deepEqual(arcs, [{ series: 2, length: 100, offset: -0 }]);
  });

  it("returns nothing when there is no usage", () => {
    assert.deepEqual(donutArcs(usageByFamily({}), 100, 2), []);
  });
});
