import {
  completeUsage,
  donutArcs,
  familySpend,
  formatCompact,
  formatUsd,
  sharePercent,
  totalTokens,
  usageSummary,
  type FamilyUsage,
} from "./usage";

function Ring({ rows, size, stroke }: { rows: FamilyUsage[]; size: number; stroke: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const arcs = donutArcs(rows, c, size > 40 ? 2 : 1.5);
  const mid = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle className="hx-usage__track" cx={mid} cy={mid} r={r} strokeWidth={stroke} />
      {arcs.map((a) => (
        <circle
          key={a.series}
          className="hx-usage__arc"
          cx={mid}
          cy={mid}
          r={r}
          strokeWidth={stroke}
          stroke={`var(--color-series-${a.series})`}
          strokeDasharray={`${a.length} ${c - a.length}`}
          strokeDashoffset={a.offset}
        />
      ))}
    </svg>
  );
}

export interface UsageDonutProps {
  /** Per-family usage. Missing families are shown at 0%: all three are always listed. */
  rows: FamilyUsage[];
  /** 88px for the docked widget; 112px (default) for the tray flyout. */
  compact?: boolean;
}

/** Donut plus legend. Spend lives in UsageTable and the widget footer, never in the legend. */
export function UsageDonut({ rows, compact = false }: UsageDonutProps) {
  const all = completeUsage(rows);
  const total = totalTokens(all);
  const size = compact ? 88 : 112;
  return (
    <div className="hx-usage" role="group" aria-label="Provider usage">
      <div className="hx-usage__ring" role="img" aria-label={usageSummary(all)}>
        <Ring rows={all} size={size} stroke={compact ? 12 : 14} />
        <div className="hx-usage__center">
          <span className="hx-usage__total">{formatCompact(total)}</span>
          <span className="hx-usage__unit">tokens</span>
        </div>
      </div>
      <ul className="hx-usage__legend">
        {all.map((r) => (
          <li key={r.family} className="hx-usage__item">
            <span
              className="hx-usage__swatch"
              style={{ background: `var(--color-series-${r.series})` }}
              aria-hidden
            />
            <span className="hx-usage__label">{r.label}</span>
            <span className="hx-usage__pct">{sharePercent(r, total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The 22px ring for the taskbar tray. */
export function UsageRing({ rows }: { rows: FamilyUsage[] }) {
  const all = completeUsage(rows);
  return (
    <span className="hx-usage-ring" role="img" aria-label={usageSummary(all)}>
      <Ring rows={all} size={22} stroke={4} />
    </span>
  );
}

/** Calls, tokens and spend per family, for the tray flyout. */
export function UsageTable({ rows }: { rows: FamilyUsage[] }) {
  const all = completeUsage(rows);
  return (
    <table className="hx-usage-table">
      <thead>
        <tr>
          <th scope="col">Family</th>
          <th scope="col">Calls</th>
          <th scope="col">Tokens</th>
          <th scope="col">Spend</th>
        </tr>
      </thead>
      <tbody>
        {all.map((r) => (
          <tr key={r.family}>
            <td>{r.label}</td>
            <td>{r.calls}</td>
            <td>{formatCompact(r.tokens)}</td>
            <td>{familySpend(r)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export interface UsageWidgetProps {
  rows: FamilyUsage[];
  /** Positioning for the dock (top-right of the desktop from 1024px up). */
  className?: string;
}

/** The docked desktop widget: title, the compact donut and a calls · spend footer. */
export function UsageWidget({ rows, className }: UsageWidgetProps) {
  const all = completeUsage(rows);
  const calls = all.reduce((a, r) => a + r.calls, 0);
  const spend = all.reduce((a, r) => a + r.costUsd, 0);
  const unpriced = all.reduce((a, r) => a + r.unpricedCalls, 0);
  const spendText = calls === unpriced ? "spend —" : `${formatUsd(spend)}${unpriced ? "+" : ""}`;
  return (
    <section
      className={className ? `hx-usage-widget ${className}` : "hx-usage-widget"}
      aria-label="Provider usage"
    >
      <div className="hx-usage-widget__head">
        <h2 className="hx-usage-widget__title">Provider usage</h2>
        <span className="hx-usage-widget__sub">tokens, this device</span>
      </div>
      <UsageDonut rows={all} compact />
      <p className="hx-usage__foot">
        {calls} calls · {spendText}
      </p>
    </section>
  );
}
