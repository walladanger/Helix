import type { ProviderFamily } from "./types";

/** One provider family's share of this device's calls. */
export interface FamilyUsage {
  family: ProviderFamily;
  /** "OpenAI-compatible", "Anthropic", "Google Gemini". */
  label: string;
  /** Fixed: 1 OpenAI-compatible, 2 Anthropic, 3 Gemini. */
  series: 1 | 2 | 3;
  calls: number;
  tokens: number;
  costUsd: number;
  /** Calls whose model had no price, so their cost is unknown. */
  unpricedCalls: number;
}

export interface DonutArc {
  series: 1 | 2 | 3;
  length: number;
  offset: number;
}

export const USAGE_FAMILIES: ReadonlyArray<Pick<FamilyUsage, "family" | "label" | "series">> = [
  { family: "openai", label: "OpenAI-compatible", series: 1 },
  { family: "anthropic", label: "Anthropic", series: 2 },
  { family: "gemini", label: "Google Gemini", series: 3 },
];

/** Always all three families, in the fixed order, filling missing ones with zeros. */
export function completeUsage(rows: FamilyUsage[]): FamilyUsage[] {
  return USAGE_FAMILIES.map(
    (f) =>
      rows.find((r) => r.family === f.family) ?? {
        ...f,
        calls: 0,
        tokens: 0,
        costUsd: 0,
        unpricedCalls: 0,
      },
  );
}

export function totalTokens(rows: FamilyUsage[]): number {
  return rows.reduce((a, r) => a + r.tokens, 0);
}

/** Arc lengths and offsets on a circle of the given circumference, with a gap between slices. */
export function donutArcs(rows: FamilyUsage[], circumference: number, gap = 0): DonutArc[] {
  const total = totalTokens(rows);
  if (total <= 0) return [];
  const live = rows.filter((r) => r.tokens > 0);
  const gaps = live.length > 1 ? gap : 0;
  let cursor = 0;
  return live.map((r) => {
    const span = (r.tokens / total) * circumference;
    const arc = { series: r.series, length: Math.max(0, span - gaps), offset: -cursor };
    cursor += span;
    return arc;
  });
}

export function sharePercent(row: FamilyUsage, total: number): string {
  return total > 0 ? `${Math.round((row.tokens / total) * 100)}%` : "0%";
}

/** Money as Helix prints it: "$0.000412", "$0.0412", "$1.20"; "—" when unknown. */
export function formatUsd(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return "—";
  if (Math.abs(n) < 0.000001) return "$0";
  if (Math.abs(n) < 0.01) return `$${n.toFixed(6)}`;
  if (Math.abs(n) < 1) return `$${n.toFixed(4)}`;
  return `$${n.toFixed(2)}`;
}

/** Token counts: "812", "4.1K", "48K", "1.2M". */
export function formatCompact(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (abs < 1000) return `${Math.round(n)}`;
  if (abs < 1e6) return `${(n / 1e3).toFixed(abs < 1e4 ? 1 : 0)}K`;
  if (abs < 1e9) return `${(n / 1e6).toFixed(abs < 1e7 ? 1 : 0)}M`;
  return `${(n / 1e9).toFixed(1)}B`;
}

/** Spend for one family: "—" with no calls, "pricing not set" if none were priced, "+" if some weren't. */
export function familySpend(row: FamilyUsage): string {
  if (row.calls === 0) return "—";
  if (row.calls === row.unpricedCalls) return "pricing not set";
  return formatUsd(row.costUsd) + (row.unpricedCalls > 0 ? "+" : "");
}

/** The ring's accessible label. */
export function usageSummary(rows: FamilyUsage[]): string {
  const total = totalTokens(rows);
  if (total === 0) return "Provider usage: no calls yet.";
  const parts = rows.map((r) => `${r.label} ${sharePercent(r, total)}`);
  return `Provider usage by tokens: ${parts.join(", ")}.`;
}
