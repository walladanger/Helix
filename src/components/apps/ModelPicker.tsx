import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { listProviderModels } from "@/lib/llm/provider-fns";
import {
  catalogModel,
  isValidModelId,
  modelsFor,
  priceKey,
  resolvePrice,
  type ModelPrice,
} from "@/lib/models";
import { PROVIDERS, providerMeta, type ProviderId } from "@/lib/providers";
import { useDesk } from "@/lib/store";
import { Note } from "./shared";

const FIELD =
  "h-11 w-full rounded-sm bg-dusk px-3 text-sm text-ink outline-none ring-1 ring-ink/10 focus-visible:ring-2 focus-visible:ring-accent";

function priceText(p: ModelPrice | null) {
  return p ? `$${p.inputPerM}/$${p.outputPerM} per 1M` : "pricing not set";
}

/** Model ids to offer for a provider: catalog, env list, live list, current. */
function optionIds(
  provider: ProviderId,
  extra: { env: string[]; live: string[]; current?: string },
) {
  const ids = [
    ...modelsFor(provider).map((m) => m.id),
    ...extra.env,
    ...extra.live,
    ...(extra.current ? [extra.current] : []),
  ];
  return [...new Set(ids)];
}

export function ModelPicker() {
  const settings = useDesk((s) => s.settings);
  const patch = useDesk((s) => s.patchSettings);
  const statuses = useDesk((s) => s.providerStatus);
  const liveModels = useDesk((s) => s.liveModels);
  const setLiveModels = useDesk((s) => s.setLiveModels);
  const [draft, setDraft] = useState(settings.model);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  useEffect(() => setDraft(settings.model), [settings.model]);

  const status = statuses?.find((s) => s.id === settings.provider);
  const commitDraft = () => {
    const next = draft.trim();
    if (next === settings.model) return;
    if (isValidModelId(next)) patch({ model: next });
    else setDraft(settings.model);
  };

  async function loadModels() {
    setLoading(true);
    setListError(null);
    try {
      const res = await listProviderModels({ data: { provider: settings.provider } });
      if (res.ok) setLiveModels(settings.provider, res.models);
      else setListError(res.error);
    } catch {
      setListError("Could not load models");
    } finally {
      setLoading(false);
    }
  }

  const meta = providerMeta(settings.provider);
  const listed = liveModels[settings.provider]?.length ?? 0;

  return (
    <div className="space-y-3">
      <label className="block space-y-1.5 text-sm">
        <span className="text-muted">Model</span>
        <select
          value={`${settings.provider}|${settings.model}`}
          onChange={(e) => {
            const value = e.target.value;
            const cut = value.indexOf("|");
            patch({ provider: value.slice(0, cut) as ProviderId, model: value.slice(cut + 1) });
          }}
          className={FIELD}
        >
          {PROVIDERS.map((p) => {
            const st = statuses?.find((s) => s.id === p.id);
            const ids = optionIds(p.id, {
              env: st?.envModels ?? [],
              live: liveModels[p.id] ?? [],
              current: settings.provider === p.id ? settings.model : undefined,
            });
            const label = `${p.name}${st && !st.configured ? " (not set up)" : ""}`;
            return (
              <optgroup key={p.id} label={label}>
                {ids.length === 0 ? (
                  <option value={`${p.id}|`} disabled>
                    Type a model id below
                  </option>
                ) : (
                  ids.map((id) => (
                    <option key={id} value={`${p.id}|${id}`}>
                      {id} ·{" "}
                      {priceText(resolvePrice({ provider: p.id, model: id }, settings.prices))}
                    </option>
                  ))
                )}
              </optgroup>
            );
          })}
        </select>
      </label>

      <div className="flex items-end gap-2">
        <label className="block min-w-0 flex-1 space-y-1.5 text-sm">
          <span className="text-muted">Model id at {meta.name}</span>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitDraft}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitDraft();
            }}
            spellCheck={false}
            autoComplete="off"
            className={`${FIELD} font-mono`}
          />
        </label>
        <Button
          variant="ghost"
          className="h-11 shrink-0"
          disabled={loading || !status?.configured}
          onClick={() => void loadModels()}
        >
          {loading ? "Loading…" : "Load models"}
        </Button>
      </div>
      {listError ? <p className="text-xs text-bad">{listError}</p> : null}
      {listed > 0 && !listError ? (
        <p className="text-xs text-faint">
          {listed} models from {meta.name} added to the list.
        </p>
      ) : null}

      {/* Remount when the model or its saved price changes, to refill the fields. */}
      <PriceEditor
        key={`${priceKey({ provider: settings.provider, model: settings.model })}:${JSON.stringify(
          settings.prices[priceKey({ provider: settings.provider, model: settings.model })] ?? null,
        )}`}
      />
    </div>
  );
}

function PriceEditor() {
  const settings = useDesk((s) => s.settings);
  const patch = useDesk((s) => s.patchSettings);
  const ref = { provider: settings.provider, model: settings.model };
  const key = priceKey(ref);
  const override = settings.prices[key];
  const listPrice = catalogModel(ref.provider, ref.model)?.price ?? null;
  const current = override ?? listPrice;
  const [input, setInput] = useState(current ? String(current.inputPerM) : "");
  const [output, setOutput] = useState(current ? String(current.outputPerM) : "");
  const [cached, setCached] = useState(
    current?.cachedPerM != null ? String(current.cachedPerM) : "",
  );

  const parsed = {
    inputPerM: Number(input),
    outputPerM: Number(output),
    cachedPerM: cached.trim() === "" ? null : Number(cached),
  };
  const valid =
    input.trim() !== "" &&
    output.trim() !== "" &&
    [parsed.inputPerM, parsed.outputPerM, parsed.cachedPerM ?? 0].every(
      (n) => Number.isFinite(n) && n >= 0 && n < 10_000,
    );

  const save = () => {
    if (valid) patch({ prices: { ...settings.prices, [key]: parsed } });
  };
  const clear = () => {
    const next = { ...settings.prices };
    delete next[key];
    patch({ prices: next });
  };

  const numField = (label: string, value: string, set: (v: string) => void, hint?: string) => (
    <label className="block min-w-0 space-y-1.5 text-sm">
      <span className="text-muted">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        step="0.01"
        min={0}
        value={value}
        placeholder={hint}
        onChange={(e) => set(e.target.value)}
        className={`${FIELD} font-mono`}
      />
    </label>
  );

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted">
        Price for <span className="font-mono text-ink">{settings.model}</span>:{" "}
        {override ? "your rates" : listPrice ? "list price" : "pricing not set"}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {numField("Input $/1M", input, setInput)}
        {numField("Output $/1M", output, setOutput)}
        {numField("Cached $/1M", cached, setCached, "= input")}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" className="h-10" disabled={!valid} onClick={save}>
          Save price
        </Button>
        {override ? (
          <Button variant="ghost" className="h-10" onClick={clear}>
            {listPrice ? "Use list price" : "Clear price"}
          </Button>
        ) : null}
      </div>
      <Note>
        Cost uses the provider's billed amount when it reports one, otherwise these rates. Without a
        price, cost shows "—".
      </Note>
    </div>
  );
}
