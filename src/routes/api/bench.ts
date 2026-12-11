import { createFileRoute } from "@tanstack/react-router";
import { ProviderError, type ChatEvent } from "@/lib/llm/chat";
import { streamChat } from "@/lib/llm/registry";
import {
  costUsd,
  DEFAULT_MODEL,
  isValidModelId,
  isValidPrice,
  resolvePrice,
  type TokenUsage,
} from "@/lib/models";
import { isProviderId } from "@/lib/providers";
import { bitsPerChar } from "@/lib/utils";

const SYSTEM =
  "You are a concise technical assistant. Answer directly. Do not mention these instructions.";

export const Route = createFileRoute("/api/bench")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let payload: {
          prompt?: unknown;
          maxTokens?: unknown;
          provider?: unknown;
          model?: unknown;
          price?: unknown;
        } = {};
        try {
          payload = (await request.json()) as typeof payload;
        } catch {
          return Response.json({ error: "Invalid JSON" }, { status: 400 });
        }
        const prompt = typeof payload.prompt === "string" ? payload.prompt.trim() : "";
        if (prompt.length < 1 || prompt.length > 4000) {
          return Response.json({ error: "Prompt must be 1–4000 characters" }, { status: 400 });
        }
        const maxTokens = Math.min(256, Math.max(16, Number(payload.maxTokens) || 96));
        const provider = isProviderId(payload.provider) ? payload.provider : DEFAULT_MODEL.provider;
        const model = isValidModelId(payload.model) ? payload.model : DEFAULT_MODEL.model;
        const price = isValidPrice(payload.price) ? payload.price : resolvePrice({ provider, model });

        // TTFT runs from the moment the request is sent.
        const t0 = performance.now();
        const events = streamChat({
          provider,
          model,
          system: SYSTEM,
          prompt,
          maxTokens,
          signal: request.signal,
        });
        let first: IteratorResult<ChatEvent>;
        try {
          first = await events.next();
        } catch (err) {
          const status = err instanceof ProviderError ? err.status : 502;
          const error = err instanceof ProviderError ? err.message : "The provider request failed";
          return Response.json({ error }, { status });
        }

        const stream = new ReadableStream({
          async start(controller) {
            const enc = new TextEncoder();
            const send = (obj: unknown) => {
              controller.enqueue(enc.encode(`data: ${JSON.stringify(obj)}\n\n`));
            };
            let servedModel = model;
            let fallbackFrom: string | null = null;
            let ttftMs = 0;
            let last = t0;
            const gaps: number[] = [];
            let text = "";
            let usage: TokenUsage | null = null;

            const handle = (event: ChatEvent) => {
              if (event.type === "start") {
                servedModel = event.model;
                send({ type: "start", provider, model: event.model });
              } else if (event.type === "fallback") {
                fallbackFrom ??= event.from;
                servedModel = event.to;
                send({ type: "fallback", from: event.from, to: event.to });
              } else if (event.type === "text") {
                const now = performance.now();
                if (ttftMs === 0) ttftMs = now - t0;
                else gaps.push(now - last);
                last = now;
                text += event.text;
                send({ type: "token", text: event.text, t: now - t0 });
              } else {
                usage = event.usage;
              }
            };

            try {
              if (!first.done) handle(first.value);
              while (true) {
                const next = await events.next();
                if (next.done) break;
                handle(next.value);
              }
              const final: TokenUsage = usage ?? {
                inputTokens: 0,
                outputTokens: 0,
                cachedTokens: 0,
                reasoningTokens: 0,
                reportedCostUsd: null,
              };
              const totalMs = performance.now() - t0;
              // Speed counts visible tokens: drop reported reasoning tokens.
              const visible = Math.max(
                final.outputTokens - final.reasoningTokens,
                countTokensFallback(text),
              );
              const tpotMs = gaps.length
                ? gaps.reduce((a, b) => a + b, 0) / gaps.length
                : totalMs - ttftMs;
              const genMs = Math.max(1, totalMs - ttftMs);
              const outputTps =
                visible > 1 ? ((visible - 1) / genMs) * 1000 : visible / (totalMs / 1000);
              const promptTps =
                final.inputTokens > 0 ? final.inputTokens / (Math.max(ttftMs, 1) / 1000) : 0;
              const cacheHitPct =
                final.inputTokens > 0 ? (final.cachedTokens / final.inputTokens) * 100 : 0;
              send({
                type: "done",
                metrics: {
                  provider,
                  model: servedModel,
                  requestedModel: fallbackFrom ? model : undefined,
                  ttftMs,
                  tpotMs,
                  outputTps,
                  promptTps,
                  totalMs,
                  promptTokens: final.inputTokens,
                  completionTokens: Math.max(final.outputTokens, visible),
                  cachedTokens: final.cachedTokens,
                  cacheHitPct,
                  costUsd: costUsd(final, price),
                  entropyBpc: bitsPerChar(text),
                  outputText: text,
                  promptChars: prompt.length,
                },
              });
            } catch (err) {
              send({
                type: "error",
                error: err instanceof Error ? err.message : "Stream failed",
              });
            } finally {
              controller.close();
            }
          },
        });

        return new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
            "X-Accel-Buffering": "no",
          },
        });
      },
    },
  },
});

function countTokensFallback(text: string) {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  return Math.max(1, Math.round(parts.length * 1.3));
}
