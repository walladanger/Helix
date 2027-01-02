import {
  emptyUsage,
  ProviderError,
  upstreamMessage,
  type ChatEvent,
  type ChatRequest,
} from "./chat.ts";
import { iterateSse } from "./sse.ts";
import { parseOpenAiUsage, type OpenAiUsageBlob } from "./usage.ts";

export type OpenAiCompatibleConfig = {
  name: string;
  baseUrl: string;
  apiKey: string | null;
  maxTokensField: "max_tokens" | "max_completion_tokens";
};

type Chunk = {
  model?: string;
  choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[];
  usage?: OpenAiUsageBlob | null;
};

function endpoint(baseUrl: string, path: string) {
  return `${baseUrl.replace(/\/+$/, "")}${path}`;
}

function headers(cfg: OpenAiCompatibleConfig): Record<string, string> {
  return {
    "Content-Type": "application/json",
    ...(cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}` } : {}),
  };
}

/** Chat Completions streaming for any OpenAI-compatible host. */
export async function* streamOpenAiCompatible(
  cfg: OpenAiCompatibleConfig,
  req: ChatRequest,
): AsyncGenerator<ChatEvent> {
  let res: Response;
  try {
    res = await fetch(endpoint(cfg.baseUrl, "/chat/completions"), {
      method: "POST",
      headers: headers(cfg),
      body: JSON.stringify({
        model: req.model,
        messages: [
          { role: "system", content: req.system },
          { role: "user", content: req.prompt },
        ],
        [cfg.maxTokensField]: req.maxTokens,
        stream: true,
        stream_options: { include_usage: true },
      }),
      signal: req.signal,
    });
  } catch (err) {
    if (req.signal?.aborted) throw err;
    throw new ProviderError(`Could not reach ${cfg.name}. Check the endpoint is running.`, 502);
  }
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ProviderError(
      upstreamMessage(cfg.name, res.status, body),
      res.status === 404 ? 404 : 502,
    );
  }

  let started = false;
  let usage = emptyUsage();
  let stopReason: string | null = null;
  for await (const chunk of iterateSse<Chunk>(res)) {
    if (!started) {
      started = true;
      yield { type: "start", model: chunk.model || req.model };
    }
    if (chunk.usage) usage = parseOpenAiUsage(chunk.usage);
    const choice = chunk.choices?.[0];
    if (choice?.finish_reason) stopReason = choice.finish_reason;
    const piece = choice?.delta?.content;
    if (piece) yield { type: "text", text: piece };
  }
  if (!started) yield { type: "start", model: req.model };
  yield { type: "end", usage, stopReason };
}

export async function listOpenAiCompatibleModels(cfg: OpenAiCompatibleConfig): Promise<string[]> {
  const res = await fetch(endpoint(cfg.baseUrl, "/models"), { headers: headers(cfg) });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ProviderError(upstreamMessage(cfg.name, res.status, body));
  }
  const json = (await res.json()) as { data?: { id?: unknown }[] };
  return (json.data ?? []).map((m) => m.id).filter((id): id is string => typeof id === "string");
}
