import { useState } from "react";
import { cx } from "./cx";
import { Button, Note } from "./primitives";
import type { ModelPrice, Provider, ProviderStatusKind } from "./types";

const STATUS_WORD: Record<ProviderStatusKind, string> = {
  ready: "Ready",
  nokey: "No key",
  error: "Error",
  local: "Self-hosted",
  checking: "Checking…",
};

/** The two-letter tile that stands in for a provider. Never a vendor logo or colour. */
export function ProviderMono({ monogram, large }: { monogram: string; large?: boolean }) {
  return (
    <span className={cx("hx-provider__mono", large && "hx-provider__mono--lg")} aria-hidden>
      {monogram.slice(0, 2).toUpperCase()}
    </span>
  );
}

export interface ProviderStatusTagProps {
  kind: ProviderStatusKind;
  /** Overrides the default word, e.g. "Not set up" for a missing base URL. */
  word?: string;
}

/** A status dot that always comes with its word. */
export function ProviderStatusTag({ kind, word }: ProviderStatusTagProps) {
  return (
    <span className={cx("hx-status", kind !== "local" && `hx-status--${kind}`)}>
      <span className="hx-status__dot" aria-hidden />
      {word ?? STATUS_WORD[kind]}
    </span>
  );
}

export interface ProviderBadgeProps {
  provider: Provider;
  /** Model id exactly as the provider spells it. */
  model?: string;
  status?: ProviderStatusKind;
  statusWord?: string;
}

/** Monogram, provider name, " · ", model id in mono. Every provider looks the same but for its letters. */
export function ProviderBadge({ provider, model, status, statusWord }: ProviderBadgeProps) {
  return (
    <span className="hx-row-wrap" style={{ gap: "var(--space-3)" }}>
      <span className="hx-provider">
        <ProviderMono monogram={provider.monogram} />
        {provider.name}
        {model ? (
          <>
            <span className="hx-provider__sep" aria-hidden>
              ·
            </span>
            <span className="hx-provider__model">{model}</span>
          </>
        ) : null}
      </span>
      {status ? <ProviderStatusTag kind={status} word={statusWord} /> : null}
    </span>
  );
}

export interface ProviderRowProps {
  provider: Provider & {
    /** "OpenAI-compatible", "Anthropic", "Gemini". */
    familyLabel: string;
    /** Server variable names, shown so whoever runs Helix knows what to set. Never values. */
    keyEnv: string;
    keyOptional?: boolean;
    baseUrlEnv?: string;
  };
  status: ProviderStatusKind;
  statusWord?: string;
}

/** One provider in Settings: monogram, name, the env var names, family, status. */
export function ProviderRow({ provider, status, statusWord }: ProviderRowProps) {
  const env = `${provider.baseUrlEnv ? `${provider.baseUrlEnv} · ` : ""}${provider.keyEnv}${
    provider.keyOptional ? " (optional)" : ""
  }`;
  return (
    <li className="hx-provider-card">
      <ProviderMono monogram={provider.monogram} large />
      <div className="hx-provider-card__body">
        <div className="hx-provider-card__name">{provider.name}</div>
        <div className="hx-provider-card__env">{env}</div>
        <div className="hx-provider-card__family">{provider.familyLabel}</div>
      </div>
      <ProviderStatusTag kind={status} word={statusWord} />
    </li>
  );
}

function priceText(p: ModelPrice | null): string {
  return p ? `$${p.inputPerM}/$${p.outputPerM} per 1M` : "pricing not set";
}

export interface ModelPickerProvider extends Provider {
  /** False adds " (not set up)" to its group and disables Load models. */
  configured: boolean;
  /** Known models with their effective price (yours, or the list price), or null. */
  models: { id: string; price: ModelPrice | null }[];
}

export interface ModelChoice {
  provider: string;
  model: string;
}

export interface ModelPickerProps {
  providers: ModelPickerProvider[];
  value: ModelChoice;
  onChange: (value: ModelChoice) => void;
  /** Fetch the provider's model list; omit to hide the button. */
  onLoadModels?: () => void;
  loading?: boolean;
  loadError?: string | null;
  /** How many models the last load added. */
  loadedCount?: number;
}

function ModelIdField({
  value,
  providerName,
  onCommit,
}: {
  value: string;
  providerName: string;
  onCommit: (id: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const commit = () => {
    const id = draft.trim();
    if (id && id !== value) onCommit(id);
    else setDraft(value);
  };
  return (
    <label className="hx-field-label" style={{ flex: 1, minWidth: 0 }}>
      <span>Model id at {providerName}</span>
      <input
        className="hx-input hx-input--mono"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
        }}
        spellCheck={false}
        autoComplete="off"
      />
    </label>
  );
}

/** Models grouped by provider, a free model id, and Load models. */
export function ModelPicker({
  providers,
  value,
  onChange,
  onLoadModels,
  loading,
  loadError,
  loadedCount,
}: ModelPickerProps) {
  const current = providers.find((p) => p.id === value.provider);
  return (
    <div className="hx-rows">
      <label className="hx-field-label">
        <span>Model</span>
        <select
          className="hx-select"
          value={`${value.provider}|${value.model}`}
          onChange={(e) => {
            const v = e.target.value;
            const cut = v.indexOf("|");
            onChange({ provider: v.slice(0, cut), model: v.slice(cut + 1) });
          }}
        >
          {providers.map((p) => {
            const ids =
              p.models.some((m) => m.id === value.model) || p.id !== value.provider || !value.model
                ? p.models
                : [...p.models, { id: value.model, price: null }];
            return (
              <optgroup key={p.id} label={`${p.name}${p.configured ? "" : " (not set up)"}`}>
                {ids.length === 0 ? (
                  <option value={`${p.id}|`} disabled>
                    Type a model id below
                  </option>
                ) : (
                  ids.map((m) => (
                    <option key={m.id} value={`${p.id}|${m.id}`}>
                      {m.id} · {priceText(m.price)}
                    </option>
                  ))
                )}
              </optgroup>
            );
          })}
        </select>
      </label>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "var(--space-2)" }}>
        <ModelIdField
          key={`${value.provider}|${value.model}`}
          value={value.model}
          providerName={current?.name ?? value.provider}
          onCommit={(model) => onChange({ provider: value.provider, model })}
        />
        {onLoadModels ? (
          <Button variant="ghost" disabled={loading || !current?.configured} onClick={onLoadModels}>
            {loading ? "Loading…" : "Load models"}
          </Button>
        ) : null}
      </div>
      {loadError ? <Note tone="error">{loadError}</Note> : null}
      {!loadError && loadedCount ? (
        <Note>
          {loadedCount} models from {current?.name ?? value.provider} added to the list.
        </Note>
      ) : null}
    </div>
  );
}

export interface PriceEditorProps {
  model: string;
  /** The provider's list price, if Helix knows it. */
  listPrice: ModelPrice | null;
  /** Rates the user saved, if any. */
  override: ModelPrice | null;
  onSave: (price: ModelPrice) => void;
  /** Back to the list price, or no price. */
  onClear: () => void;
}

function num(v: string): number | null {
  if (v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function PriceFields({ model, listPrice, override, onSave, onClear }: PriceEditorProps) {
  const start = override ?? listPrice;
  const [input, setInput] = useState(start ? String(start.inputPerM) : "");
  const [output, setOutput] = useState(start ? String(start.outputPerM) : "");
  const [cached, setCached] = useState(start?.cachedPerM != null ? String(start.cachedPerM) : "");
  const inN = num(input);
  const outN = num(output);
  const cachedN = cached.trim() === "" ? null : num(cached);
  const valid = inN != null && outN != null && (cached.trim() === "" || cachedN != null);
  const field = (label: string, v: string, set: (s: string) => void, placeholder?: string) => (
    <label className="hx-field-label" style={{ minWidth: 0 }}>
      <span>{label}</span>
      <input
        className="hx-input hx-input--mono"
        inputMode="decimal"
        value={v}
        placeholder={placeholder}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
  return (
    <div className="hx-rows">
      <p className="hx-field-label" style={{ margin: 0 }}>
        Price for{" "}
        <span className="hx-mono" style={{ color: "var(--color-ink)" }}>
          {model}
        </span>
        : {override ? "your rates" : listPrice ? "list price" : "pricing not set"}
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "var(--space-2)",
        }}
      >
        {field("Input $/1M", input, setInput)}
        {field("Output $/1M", output, setOutput)}
        {field("Cached $/1M", cached, setCached, "= input")}
      </div>
      <div className="hx-row-wrap">
        <Button
          variant="ghost"
          compact
          disabled={!valid}
          onClick={() => {
            if (inN != null && outN != null)
              onSave({ inputPerM: inN, outputPerM: outN, cachedPerM: cachedN });
          }}
        >
          Save price
        </Button>
        {override ? (
          <Button variant="ghost" compact onClick={onClear}>
            {listPrice ? "Use list price" : "Clear price"}
          </Button>
        ) : null}
      </div>
      <Note>
        Cost uses the provider&apos;s billed amount when it reports one, otherwise these rates.
        Without a price, cost shows &quot;—&quot;.
      </Note>
    </div>
  );
}

/** Rates per 1M tokens for the selected model; refills when the model or saved rates change. */
export function PriceEditor(props: PriceEditorProps) {
  return <PriceFields key={`${props.model}:${JSON.stringify(props.override)}`} {...props} />;
}
