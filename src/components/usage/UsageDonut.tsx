import { useDesk } from "@/lib/store";
import { donutArcs, usageByFamily, type FamilyUsage } from "@/lib/usage";
import { cn, fmtCompact, fmtUsd } from "@/lib/utils";

const SERIES_VAR = {
  1: "var(--color-series-1)",
  2: "var(--color-series-2)",
  3: "var(--color-series-3)",
} as const;

function useFamilies() {
  const usage = useDesk((s) => s.usage);
  return usageByFamily(usage);
}

function Ring({
  rows,
  size,
  stroke,
  className,
}: {
  rows: FamilyUsage[];
  size: number;
  stroke: number;
  className?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const arcs = donutArcs(rows, c, size > 40 ? 2 : 1.5);
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={cn("-rotate-90", className)}
      aria-hidden
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--color-hairline)"
        strokeWidth={stroke}
      />
      {arcs.map((a) => (
        <circle
          key={a.series}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={SERIES_VAR[a.series]}
          strokeWidth={stroke}
          strokeDasharray={`${a.length} ${c - a.length}`}
          strokeDashoffset={a.offset}
        />
      ))}
    </svg>
  );
}

function summary(rows: FamilyUsage[]) {
  const total = rows.reduce((a, r) => a + r.tokens, 0);
  if (total === 0) return "Provider usage: no calls yet.";
  return `Provider usage by tokens: ${rows
    .map((r) => `${r.label} ${Math.round(r.share * 100)}%`)
    .join(", ")}.`;
}

function spend(r: FamilyUsage) {
  if (r.calls === 0) return "—";
  if (r.calls === r.unpricedCalls) return "pricing not set";
  return fmtUsd(r.costUsd) + (r.unpricedCalls > 0 ? "+" : "");
}

/** Donut plus legend: all three provider families, always listed. Spend lives in UsageTable. */
export function UsageDonut({ compact = false }: { compact?: boolean }) {
  const rows = useFamilies();
  const total = rows.reduce((a, r) => a + r.tokens, 0);
  const size = compact ? 88 : 112;
  return (
    <div className="flex items-center gap-4" role="group" aria-label="Provider usage">
      <div className="relative shrink-0" role="img" aria-label={summary(rows)}>
        <Ring rows={rows} size={size} stroke={compact ? 12 : 14} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-sm tabular leading-tight text-ink">
            {fmtCompact(total)}
          </span>
          <span className="text-[11px] leading-tight text-muted">tokens</span>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-1.5">
        {rows.map((r) => (
          <li key={r.family} className="flex items-center gap-2 text-xs">
            <span
              className="size-2.5 shrink-0 rounded-[2px]"
              style={{ background: SERIES_VAR[r.series] }}
              aria-hidden
            />
            <span className="min-w-0 flex-1 truncate text-ink">{r.label}</span>
            <span className="font-mono tabular text-muted">
              {total > 0 ? `${Math.round(r.share * 100)}%` : "0%"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 24px ring for the taskbar tray. */
export function UsageMiniRing() {
  const rows = useFamilies();
  return (
    <span role="img" aria-label={summary(rows)} className="inline-flex">
      <Ring rows={rows} size={22} stroke={4} />
    </span>
  );
}

/** Per-family detail used in the tray flyout. */
export function UsageTable() {
  const rows = useFamilies();
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-left text-faint">
          <th className="pb-1 font-normal">Family</th>
          <th className="pb-1 text-right font-normal">Calls</th>
          <th className="pb-1 text-right font-normal">Tokens</th>
          <th className="pb-1 text-right font-normal">Spend</th>
        </tr>
      </thead>
      <tbody className="font-mono tabular">
        {rows.map((r) => (
          <tr key={r.family}>
            <td className="py-0.5 font-sans text-ink">{r.label}</td>
            <td className="py-0.5 text-right text-muted">{r.calls}</td>
            <td className="py-0.5 text-right text-muted">{fmtCompact(r.tokens)}</td>
            <td className="py-0.5 text-right text-muted">{spend(r)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
