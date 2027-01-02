import {
  Activity,
  Cpu,
  FlaskConical,
  Gauge,
  Leaf,
  MemoryStick,
  Settings2,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { HelixMark } from "@/components/desktop/HelixMark";
import { useDesk } from "@/lib/store";
import type { AppId } from "@/lib/types";
import { fmtBytes, fmtMs, fmtNum, fmtPct, fmtTps, fmtUsd } from "@/lib/utils";
import { Note, Section, Tile } from "./shared";

const TIP = {
  background: "var(--color-mica)",
  border: "1px solid rgb(255 255 255 / 0.1)",
  borderRadius: 8,
  fontSize: 12,
};

const LAUNCHERS: { id: AppId; label: string; icon: typeof Activity }[] = [
  { id: "telemetry", label: "Telemetry", icon: Activity },
  { id: "bench", label: "Bench Lab", icon: Gauge },
  { id: "eval", label: "Eval Suite", icon: FlaskConical },
  { id: "hardware", label: "Hardware", icon: Cpu },
  { id: "cost", label: "Cost Ledger", icon: Leaf },
  { id: "settings", label: "Settings", icon: Settings2 },
];

export function DashboardApp() {
  const history = useDesk((s) => s.history);
  const quality = useDesk((s) => s.quality);
  const settings = useDesk((s) => s.settings);
  const host = useDesk((s) => s.host);
  const liveRunning = useDesk((s) => s.liveRunning);
  const openApp = useDesk((s) => s.openApp);

  const last = history[0];
  const runs = history.length;
  const avgTps = runs ? history.reduce((a, r) => a + r.outputTps, 0) / runs : null;
  const avgTtft = runs ? history.reduce((a, r) => a + r.ttftMs, 0) / runs : null;
  const totalCost = history.reduce((a, r) => a + (r.costUsd ?? 0), 0);
  const totalOut = history.reduce((a, r) => a + r.completionTokens, 0);

  const chart = [...history]
    .reverse()
    .map((r, i) => ({ i: i + 1, tps: r.outputTps, ttft: r.ttftMs, cost: r.costUsd }));

  const now = new Date();

  return (
    <div className="relative space-y-5 overflow-hidden p-4">
      <div className="aurora-orb -top-24 -right-16 h-64 w-64 bg-helix" />
      <div className="aurora-orb top-1/2 -left-24 h-72 w-72 bg-helix-2" />

      <header className="aurora-card aurora-glow relative flex flex-wrap items-center justify-between gap-4 rounded-lg px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="aurora-text">
            <HelixMark className="h-11 w-11" />
          </div>
          <div>
            <h2 className="aurora-text text-2xl font-bold tracking-tight">Helix</h2>
            <p className="mt-0.5 text-sm text-muted">
              LLM observability · {settings.model}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono text-xl tabular leading-tight tracking-tight">
            {now.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
          </div>
          <div className="text-xs text-faint">
            {liveRunning ? "Probe running…" : runs ? `${runs} probe${runs === 1 ? "" : "s"} recorded` : "No probes yet"}
          </div>
        </div>
      </header>

      <div className="aurora-divider" />

      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <Tile
          label="Avg speed"
          value={fmtTps(avgTps)}
          hint={last ? `Last ${fmtTps(last.outputTps)}` : "Across all runs"}
          tone={avgTps != null && avgTps > 40 ? "ok" : "ink"}
        />
        <Tile
          label="Avg TTFT"
          value={fmtMs(avgTtft)}
          hint={last ? `Last ${fmtMs(last.ttftMs)}` : "Request → first token"}
          tone={avgTtft != null && avgTtft < 800 ? "ok" : "ink"}
        />
        <Tile label="Tokens out" value={fmtNum(totalOut, 0)} hint={`${runs} run${runs === 1 ? "" : "s"}`} />
        <Tile
          label="Total cost"
          value={fmtUsd(runs ? totalCost : null)}
          hint={last ? `Last ${fmtUsd(last.costUsd)}` : "Per-run pricing"}
          tone={totalCost > 1 ? "warn" : "ink"}
        />
      </div>

      <Section title="Throughput across runs">
        <div className="h-36 rounded-md bg-ink/5 p-2">
          {chart.length < 2 ? (
            <div className="flex h-full items-center justify-center px-4 text-center text-sm text-faint">
              Run a probe from Telemetry or Bench Lab to plot speed over time.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashTps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-helix)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--color-helix-2)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="i" hide />
                <YAxis hide />
                <Tooltip contentStyle={TIP} labelFormatter={(v) => `Run ${String(v)}`} />
                <Area
                  type="monotone"
                  dataKey="tps"
                  stroke="var(--color-helix)"
                  fill="url(#dashTps)"
                  name="t/s"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </Section>

      <div className="grid gap-3 md:grid-cols-2">
        <Section title="Quality snapshot">
          <div className="grid grid-cols-2 gap-2">
            <Tile
              label="MMLU"
              value={quality?.mmlu != null ? fmtPct(quality.mmlu * 100) : "—"}
              hint="General knowledge"
            />
            <Tile
              label="GSM8K"
              value={quality?.gsm8k != null ? fmtPct(quality.gsm8k * 100) : "—"}
              hint="Grade-school math"
            />
            <Tile
              label="HumanEval"
              value={quality?.humanEval != null ? fmtPct(quality.humanEval * 100) : "—"}
              hint="Coding tests"
            />
            <Tile
              label="RAG faith"
              value={quality?.rag ? fmtPct(quality.rag.faithfulness * 100) : "—"}
              hint="Grounded answers"
            />
          </div>
        </Section>

        <Section title="This machine">
          <div className="grid grid-cols-2 gap-2">
            <Tile label="GPU" value={host?.gpuName ?? "Detecting…"} hint="WebGPU adapter" />
            <Tile label="Cores" value={host?.cores != null ? String(host.cores) : "—"} hint="Logical processors" />
            <Tile label="JS heap" value={host?.heapUsed != null ? fmtBytes(host.heapUsed) : "—"} hint="Renderer memory" />
            <Tile
              label="Device mem"
              value={host?.deviceMemoryGb != null ? `${host.deviceMemoryGb} GB` : "—"}
              hint="navigator.memory"
            />
          </div>
          <div className="flex items-center gap-1.5 text-xs text-faint">
            <MemoryStick className="h-3.5 w-3.5" />
            Sampled every 2 s from browser APIs — estimates only.
          </div>
        </Section>
      </div>

      <Section title="Jump into an app">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {LAUNCHERS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => openApp(id)}
              className="aurora-card group flex flex-col items-center gap-2 rounded-md px-2 py-3 text-xs text-muted transition-colors hover:text-ink"
            >
              <Icon className="h-5 w-5 text-helix transition-transform group-hover:scale-110" />
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </div>
      </Section>

      <Note>
        Helix measures speed, hardware demand, quality, and cost for {settings.model} — all
        figures are live estimates from probes and browser telemetry.
      </Note>
    </div>
  );
}