import assert from "node:assert/strict";
import { test } from "node:test";
import {
  completeUsage,
  donutArcs,
  familySpend,
  formatCompact,
  usageSummary,
  type FamilyUsage,
} from "./usage.ts";

const row = (over: Partial<FamilyUsage>): FamilyUsage => ({
  family: "openai",
  label: "OpenAI-compatible",
  series: 1,
  calls: 0,
  tokens: 0,
  costUsd: 0,
  unpricedCalls: 0,
  ...over,
});

test("completeUsage always lists all three families in the fixed order", () => {
  const rows = completeUsage([
    row({ family: "gemini", label: "Google Gemini", series: 3, tokens: 5 }),
  ]);
  assert.deepEqual(
    rows.map((r) => [r.family, r.series, r.tokens]),
    [
      ["openai", 1, 0],
      ["anthropic", 2, 0],
      ["gemini", 3, 5],
    ],
  );
});

test("donutArcs splits the circle by token share with gaps between live slices", () => {
  const rows = completeUsage([
    row({ tokens: 300 }),
    row({ family: "anthropic", label: "Anthropic", series: 2, tokens: 100 }),
  ]);
  const arcs = donutArcs(rows, 100, 2);
  assert.equal(arcs.length, 2);
  assert.deepEqual(arcs[0], { series: 1, length: 73, offset: -0 });
  assert.deepEqual(arcs[1], { series: 2, length: 23, offset: -75 });
  assert.deepEqual(donutArcs(completeUsage([]), 100, 2), []);
  assert.deepEqual(donutArcs(completeUsage([row({ tokens: 10 })]), 100, 2), [
    { series: 1, length: 100, offset: -0 },
  ]);
});

test("familySpend is honest about unknown prices", () => {
  assert.equal(familySpend(row({})), "—");
  assert.equal(familySpend(row({ calls: 3, unpricedCalls: 3 })), "pricing not set");
  assert.equal(familySpend(row({ calls: 3, unpricedCalls: 1, costUsd: 0.0412 })), "$0.0412+");
  assert.equal(familySpend(row({ calls: 3, costUsd: 1.5 })), "$1.50");
});

test("usageSummary names every family with its share", () => {
  assert.equal(usageSummary(completeUsage([])), "Provider usage: no calls yet.");
  const rows = completeUsage([
    row({ tokens: 3 }),
    row({ family: "gemini", label: "Google Gemini", series: 3, tokens: 1 }),
  ]);
  assert.equal(
    usageSummary(rows),
    "Provider usage by tokens: OpenAI-compatible 75%, Anthropic 0%, Google Gemini 25%.",
  );
});

test("formatCompact matches the app's token format", () => {
  assert.equal(formatCompact(812), "812");
  assert.equal(formatCompact(4100), "4.1K");
  assert.equal(formatCompact(48200), "48K");
  assert.equal(formatCompact(1_200_000), "1.2M");
});
