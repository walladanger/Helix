import { FAMILIES, PROVIDERS, type ProviderFamily, type ProviderId } from "./providers.ts";
import type { ProviderUsage } from "./types.ts";

export type FamilyUsage = {
  family: ProviderFamily;
  label: string;
  series: 1 | 2 | 3;
  calls: number;
  tokens: number;
  inputTokens: number;
  outputTokens: number;
  /** Spend on priced calls. */
  costUsd: number;
  unpricedCalls: number;
  /** Share of all tokens, 0–1. */
  share: number;
};

/** Roll per-provider totals up into the three families, always all three. */
export function usageByFamily(
  usage: Partial<Record<ProviderId, ProviderUsage>>,
): FamilyUsage[] {
  const rows = FAMILIES.map((f) => {
    const members = PROVIDERS.filter((p) => p.family === f.id);
    const sum = (pick: (u: ProviderUsage) => number) =>
      members.reduce((acc, p) => acc + (usage[p.id] ? pick(usage[p.id]!) : 0), 0);
    const inputTokens = sum((u) => u.inputTokens);
    const outputTokens = sum((u) => u.outputTokens);
    return {
      family: f.id,
      label: f.label,
      series: f.series,
      calls: sum((u) => u.calls),
      tokens: inputTokens + outputTokens,
      inputTokens,
      outputTokens,
      costUsd: sum((u) => u.costUsd),
      unpricedCalls: sum((u) => u.unpricedCalls),
      share: 0,
    };
  });
  const total = rows.reduce((a, r) => a + r.tokens, 0);
  return rows.map((r) => ({ ...r, share: total > 0 ? r.tokens / total : 0 }));
}

export type DonutArc = { series: 1 | 2 | 3; length: number; offset: number };

/**
 * Lay the slices out on a ring of `circumference`, starting at 12 o'clock,
 * with `gap` units between neighbouring non-empty slices.
 */
export function donutArcs(rows: FamilyUsage[], circumference: number, gap = 0): DonutArc[] {
  const live = rows.filter((r) => r.share > 0);
  const gaps = live.length > 1 ? gap : 0;
  let cursor = 0;
  return live.map((r) => {
    const span = r.share * circumference;
    const arc = { series: r.series, length: Math.max(0, span - gaps), offset: -cursor };
    cursor += span;
    return arc;
  });
}
