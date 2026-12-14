import { Button } from "@/components/ui/button";
import { GPU_PROFILES, type GpuId } from "@/lib/models";
import { FAMILIES, PROVIDERS, type ProviderInfo, type ProviderStatus } from "@/lib/providers";
import { useDesk } from "@/lib/store";
import type { ThemePref } from "@/lib/types";
import { useProviderStatus } from "@/lib/use-provider-status";
import { cn } from "@/lib/utils";
import { ModelPicker } from "./ModelPicker";
import { ProviderMono, ProviderStatusTag, type StatusKind } from "./ProviderBadge";
import { Note, Section } from "./shared";

const THEMES: { id: ThemePref; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

function statusOf(p: ProviderInfo, st: ProviderStatus | undefined): { kind: StatusKind; word?: string } {
  if (!st) return { kind: "checking" };
  if (!st.configured) return p.baseUrlEnv ? { kind: "nokey", word: "Not set up" } : { kind: "nokey" };
  return p.keyOptional ? { kind: "local" } : { kind: "ready" };
}

export function SettingsApp() {
  const settings = useDesk((s) => s.settings);
  const patch = useDesk((s) => s.patchSettings);
  const clearHistory = useDesk((s) => s.clearHistory);
  const resetUsage = useDesk((s) => s.resetUsage);
  const history = useDesk((s) => s.history);
  const statuses = useProviderStatus();

  return (
    <div className="space-y-5 p-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Settings</h2>
        <p className="mt-0.5 text-sm text-muted">
          Appearance, providers, model, serving GPU, and energy assumptions.
        </p>
      </div>

      <Section title="Appearance">
        <div
          role="radiogroup"
          aria-label="Theme"
          className="inline-flex rounded-sm bg-dusk p-1 ring-1 ring-ink/10"
        >
          {THEMES.map((t) => {
            const on = settings.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => patch({ theme: t.id })}
                className={cn(
                  "h-9 rounded-xs px-4 text-sm transition-colors duration-150",
                  on ? "bg-accent font-medium text-accent-fg" : "text-muted hover:text-ink",
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        <Note>System follows your device's light or dark setting.</Note>
      </Section>

      <Section title="Providers">
        <ul className="space-y-2">
          {PROVIDERS.map((p) => {
            const st = statuses?.find((s) => s.id === p.id);
            const status = statusOf(p, st);
            const family = FAMILIES.find((f) => f.id === p.family)?.label;
            return (
              <li key={p.id} className="flex items-center gap-3 rounded-md bg-ink/5 p-3">
                <ProviderMono id={p.id} large />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="truncate font-mono text-xs text-muted">
                    {p.baseUrlEnv ? `${p.baseUrlEnv} · ` : ""}
                    {p.keyEnv}
                    {p.keyOptional ? " (optional)" : ""}
                  </p>
                  <p className="text-xs text-faint">{family}</p>
                </div>
                <ProviderStatusTag kind={status.kind} word={status.word} />
              </li>
            );
          })}
        </ul>
        <Note>
          Keys live in server environment variables and never reach the browser. Set the variable
          on the server, then reload. The custom endpoint takes any OpenAI-compatible base URL,
          such as Ollama, vLLM or LM Studio.
        </Note>
      </Section>

      <Section title="Model">
        <ModelPicker />
      </Section>

      <Section title="Serving GPU (estimates)">
        <select
          value={settings.gpu}
          onChange={(e) => patch({ gpu: e.target.value as GpuId })}
          className="h-11 w-full rounded-sm bg-dusk px-3 text-sm text-ink outline-none ring-1 ring-ink/10 focus-visible:ring-2 focus-visible:ring-accent"
        >
          {GPU_PROFILES.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name} · {g.tdpW} W · {g.vramGB} GB
            </option>
          ))}
        </select>
        <Note>
          Used for KV / VRAM / watt math. Hosted APIs do not expose the GPUs behind them.
        </Note>
      </Section>

      <Section title="Energy">
        <label className="block space-y-1.5 text-sm">
          <span className="text-muted">Electricity ($/kWh)</span>
          <input
            type="number"
            step="0.01"
            min={0}
            value={settings.kwhUsd}
            onChange={(e) => patch({ kwhUsd: Number(e.target.value) })}
            className="h-11 w-full rounded-sm bg-dusk px-3 font-mono text-ink outline-none ring-1 ring-ink/10 focus-visible:ring-2 focus-visible:ring-accent"
          />
        </label>
        <label className="block space-y-1.5 text-sm">
          <span className="text-muted">Grid carbon (g CO₂ / kWh)</span>
          <input
            type="number"
            step="1"
            min={0}
            value={settings.carbonGPerKwh}
            onChange={(e) => patch({ carbonGPerKwh: Number(e.target.value) })}
            className="h-11 w-full rounded-sm bg-dusk px-3 font-mono text-ink outline-none ring-1 ring-ink/10 focus-visible:ring-2 focus-visible:ring-accent"
          />
        </label>
      </Section>

      <Section title="Session">
        <p className="text-sm text-muted">{history.length} stored benches on this device.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={clearHistory}>
            Clear history
          </Button>
          <Button variant="ghost" onClick={resetUsage}>
            Reset usage
          </Button>
        </div>
      </Section>
    </div>
  );
}

export function RecycleApp() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center">
      <p className="text-sm font-medium">Recycle Bin is empty</p>
      <p className="max-w-xs text-xs text-faint">
        Closed windows are not discarded. Reopen them from the desktop or Start.
      </p>
    </div>
  );
}
