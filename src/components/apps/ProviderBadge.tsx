import { providerMeta, type ProviderId } from "@/lib/providers";
import { cn } from "@/lib/utils";

/** Provider identity without vendor branding: a two-letter monogram tile. */
export function ProviderMono({ id, large = false }: { id: ProviderId; large?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-ink/10 font-mono font-semibold uppercase tracking-wide text-ink",
        large ? "size-11 rounded-sm text-sm" : "size-5 rounded-xs text-[10px]",
      )}
    >
      {providerMeta(id).monogram}
    </span>
  );
}

export function ProviderBadge({ provider, model }: { provider: ProviderId; model?: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2 text-xs font-medium text-ink">
      <ProviderMono id={provider} />
      <span className="shrink-0">{providerMeta(provider).name}</span>
      {model ? (
        <>
          <span className="text-muted" aria-hidden>
            ·
          </span>
          <span className="truncate font-mono font-normal text-muted">{model}</span>
        </>
      ) : null}
    </span>
  );
}

export type StatusKind = "ready" | "nokey" | "error" | "local" | "checking";

const STATUS_STYLE: Record<StatusKind, { dot: string; text: string; word: string }> = {
  ready: { dot: "bg-ok", text: "text-ok", word: "Ready" },
  nokey: { dot: "bg-warn", text: "text-warn", word: "No key" },
  error: { dot: "bg-bad", text: "text-bad", word: "Error" },
  local: { dot: "bg-muted", text: "text-muted", word: "Self-hosted" },
  checking: { dot: "bg-faint", text: "text-faint", word: "Checking…" },
};

/** Status always pairs a word with the dot. */
export function ProviderStatusTag({ kind, word }: { kind: StatusKind; word?: string }) {
  const s = STATUS_STYLE[kind];
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 text-xs", s.text)}>
      <span className={cn("size-1.5 rounded-full", s.dot)} aria-hidden />
      {word ?? s.word}
    </span>
  );
}
