import {
  emptyUsage,
  ProviderError,
  upstreamMessage,
  type ChatEvent,
  type ChatRequest,
} from "./chat.ts";
import { iterateSse } from "./sse.ts";
import { parseGeminiUsage, type GeminiUsageBlob } from "./usage.ts";

const BASE = "https://generativelanguage.googleapis.com/v1beta";

/** Gemini 2.5 and 3 models think, and thinking counts toward maxOutputTokens. */
const THINKING_MODEL = /^gemini-(2\.5|[3-9])/;
/** `thinkingLevel` exists from Gemini 3; 2.5 models reject it. */
const HAS_THINKING_LEVEL = /^gemini-[3-9]/;
export const GEMINI_THINKING_HEADROOM = 1024;

type Chunk = {
  modelVersion?: string;
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
    finishReason?: string;
  }[];
  usageMetadata?: GeminiUsageBlob;
  promptFeedback?: { blockReason?: string };
};

export function geminiModelId(model: string) {
  return model.replace(/^models\//, "");
}

export function geminiBody(req: ChatRequest) {
  const id = geminiModelId(req.model);
  const thinks = THINKING_MODEL.test(id);
  return {
    system_instruction: { parts: [{ text: req.system }] },
    contents: [{ role: "user", parts: [{ text: req.prompt }] }],
    generationConfig: {
      maxOutputTokens: req.maxTokens + (thinks ? GEMINI_THINKING_HEADROOM : 0),
      ...(HAS_THINKING_LEVEL.test(id) ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
    },
  };
}

/** Native generateContent streaming (`alt=sse`). */
export async function* streamGemini(apiKey: string, req: ChatRequest): AsyncGenerator<ChatEvent> {
  const id = geminiModelId(req.model);
  let res: Response;
  try {
    res = await fetch(`${BASE}/models/${encodeURIComponent(id)}:streamGenerateContent?alt=sse`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(geminiBody(req)),
      signal: req.signal,
    });
  } catch (err) {
    if (req.signal?.aborted) throw err;
    throw new ProviderError("Could not reach Gemini.", 502);
  }
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ProviderError(
      upstreamMessage("Gemini", res.status, body),
      res.status === 404 ? 404 : 502,
    );
  }

  let started = false;
  let sawText = false;
  let usage = emptyUsage();
  let stopReason: string | null = null;
  let blocked: string | null = null;
  for await (const chunk of iterateSse<Chunk>(res)) {
    if (!started) {
      started = true;
      yield { type: "start", model: chunk.modelVersion || id };
    }
    if (chunk.usageMetadata) usage = parseGeminiUsage(chunk.usageMetadata);
    if (chunk.promptFeedback?.blockReason) blocked = chunk.promptFeedback.blockReason;
    const cand = chunk.candidates?.[0];
    if (cand?.finishReason) stopReason = cand.finishReason;
    for (const part of cand?.content?.parts ?? []) {
      if (part.thought || !part.text) continue;
      sawText = true;
      yield { type: "text", text: part.text };
    }
  }
  if (!sawText && (blocked || stopReason === "SAFETY" || stopReason === "PROHIBITED_CONTENT")) {
    throw new ProviderError(`Gemini declined this prompt (${blocked ?? stopReason}).`, 422);
  }
  if (!sawText && stopReason === "MAX_TOKENS") {
    throw new ProviderError(
      "The model spent its whole token budget before answering. Raise Max tokens and try again.",
      422,
    );
  }
  if (!started) yield { type: "start", model: id };
  yield { type: "end", usage, stopReason };
}

export async function listGeminiModels(apiKey: string): Promise<string[]> {
  const res = await fetch(`${BASE}/models?pageSize=200`, {
    headers: { "x-goog-api-key": apiKey },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ProviderError(upstreamMessage("Gemini", res.status, body));
  }
  const json = (await res.json()) as {
    models?: { name?: unknown; supportedGenerationMethods?: unknown }[];
  };
  return (json.models ?? [])
    .filter(
      (m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes("generateContent"),
    )
    .map((m) => (typeof m.name === "string" ? geminiModelId(m.name) : ""))
    .filter(Boolean);
}
