/**
 * Server-only provider registry. Reads API keys from server environment
 * variables and routes each request to its family's adapter. Keys never
 * leave this module: callers only learn whether a provider is configured.
 */
import { providerMeta, PROVIDERS, type ProviderId, type ProviderStatus } from "../providers.ts";
import type { TokenUsage } from "../models.ts";
import { ProviderError, type ChatEvent, type ChatRequest } from "./chat.ts";
import {
  listOpenAiCompatibleModels,
  streamOpenAiCompatible,
  type OpenAiCompatibleConfig,
} from "./openai-compatible.ts";

type Env = Record<string, string | undefined>;

function read(env: Env, name: string | undefined): string | null {
  if (!name) return null;
  const value = env[name]?.trim();
  return value ? value : null;
}

function splitModels(value: string | null): string[] {
  return (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50);
}

export function isConfigured(id: ProviderId, env: Env = process.env): boolean {
  const meta = providerMeta(id);
  if (meta.baseUrlEnv && !read(env, meta.baseUrlEnv)) return false;
  return meta.keyOptional ? true : Boolean(read(env, meta.keyEnv));
}

export function providerStatuses(env: Env = process.env): ProviderStatus[] {
  return PROVIDERS.map((p) => ({
    id: p.id,
    configured: isConfigured(p.id, env),
    envModels: p.modelsEnv ? splitModels(read(env, p.modelsEnv)) : [],
  }));
}

function notConfigured(id: ProviderId): ProviderError {
  const meta = providerMeta(id);
  const what = meta.baseUrlEnv ? `${meta.baseUrlEnv}` : meta.keyEnv;
  return new ProviderError(
    `${meta.name} is not set up on this server. Add ${what} to the server environment.`,
    503,
  );
}

export function openAiConfig(id: ProviderId, env: Env = process.env): OpenAiCompatibleConfig {
  const meta = providerMeta(id);
  const baseUrl = meta.baseUrl ?? read(env, meta.baseUrlEnv);
  if (!baseUrl || !isConfigured(id, env)) throw notConfigured(id);
  return {
    name: meta.name,
    baseUrl,
    apiKey: read(env, meta.keyEnv),
    maxTokensField: meta.maxTokensField ?? "max_tokens",
  };
}

function requireKey(id: ProviderId, env: Env): string {
  const key = read(env, providerMeta(id).keyEnv);
  if (!key) throw notConfigured(id);
  return key;
}

export async function* streamChat(
  req: ChatRequest,
  env: Env = process.env,
): AsyncGenerator<ChatEvent> {
  const family = providerMeta(req.provider).family;
  if (family === "anthropic") {
    const key = requireKey(req.provider, env);
    const { streamAnthropic } = await import("./anthropic.ts");
    yield* streamAnthropic(key, req);
  } else if (family === "gemini") {
    const key = requireKey(req.provider, env);
    const { streamGemini } = await import("./gemini.ts");
    yield* streamGemini(key, req);
  } else {
    yield* streamOpenAiCompatible(openAiConfig(req.provider, env), req);
  }
}

export type ChatResult = {
  text: string;
  model: string;
  usage: TokenUsage;
  fallbackFrom: string | null;
};

/** Run a request to completion and collect the text. */
export async function completeChat(req: ChatRequest, env: Env = process.env): Promise<ChatResult> {
  let text = "";
  let model = req.model;
  let usage: TokenUsage | null = null;
  let fallbackFrom: string | null = null;
  for await (const event of streamChat(req, env)) {
    if (event.type === "start") model = event.model;
    else if (event.type === "text") text += event.text;
    else if (event.type === "fallback") {
      fallbackFrom ??= event.from;
      model = event.to;
    } else if (event.type === "end") usage = event.usage;
  }
  if (!usage) throw new ProviderError("The stream ended early.");
  return { text, model, usage, fallbackFrom };
}

export async function listModels(id: ProviderId, env: Env = process.env): Promise<string[]> {
  const meta = providerMeta(id);
  let ids: string[];
  if (meta.family === "anthropic") {
    const { listAnthropicModels } = await import("./anthropic.ts");
    ids = await listAnthropicModels(requireKey(id, env));
  } else if (meta.family === "gemini") {
    const { listGeminiModels } = await import("./gemini.ts");
    ids = await listGeminiModels(requireKey(id, env));
  } else {
    ids = await listOpenAiCompatibleModels(openAiConfig(id, env));
  }
  return [...new Set(ids)].sort().slice(0, 200);
}
