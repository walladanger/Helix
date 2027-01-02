import { a as __exportAll, i as upstreamMessage, r as emptyUsage, t as ProviderError } from "./chat-DCupMk28.mjs";
import { i as providerMeta, n as PROVIDERS } from "./providers-BIiBD6Nu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/registry-DMKcAjyo.js
function parseOpenAiUsage(raw) {
	const inputTokens = num(raw?.prompt_tokens ?? raw?.input_tokens);
	const outputTokens = num(raw?.completion_tokens ?? raw?.output_tokens);
	const cachedTokens = num(raw?.prompt_tokens_details?.cached_tokens ?? raw?.prompt_cache_hit_tokens);
	const reasoningTokens = num(raw?.completion_tokens_details?.reasoning_tokens);
	let reportedCostUsd = null;
	if (isNum(raw?.cost_in_usd_ticks)) reportedCostUsd = raw.cost_in_usd_ticks / 1e10;
	else if (isNum(raw?.cost)) reportedCostUsd = raw.cost;
	return {
		inputTokens,
		outputTokens,
		cachedTokens,
		reasoningTokens,
		reportedCostUsd
	};
}
function parseAnthropicUsage(raw) {
	const cacheRead = num(raw?.cache_read_input_tokens);
	return {
		inputTokens: num(raw?.input_tokens) + cacheRead + num(raw?.cache_creation_input_tokens),
		outputTokens: num(raw?.output_tokens),
		cachedTokens: cacheRead,
		reasoningTokens: 0,
		reportedCostUsd: null
	};
}
function parseGeminiUsage(raw) {
	return {
		inputTokens: num(raw?.promptTokenCount),
		outputTokens: num(raw?.candidatesTokenCount) + num(raw?.thoughtsTokenCount),
		cachedTokens: num(raw?.cachedContentTokenCount),
		reasoningTokens: num(raw?.thoughtsTokenCount),
		reportedCostUsd: null
	};
}
function isNum(n) {
	return typeof n === "number" && Number.isFinite(n);
}
function num(n) {
	return isNum(n) && n > 0 ? n : 0;
}
/**
* Read a Server-Sent Events body and yield each `data:` payload parsed as
* JSON. Works for OpenAI-compatible streams and Gemini's `alt=sse` stream.
* `[DONE]`, empty payloads and unparseable keepalives are skipped.
*/
async function* iterateSse(res) {
	const reader = res.body?.getReader();
	if (!reader) return;
	const dec = new TextDecoder();
	let buf = "";
	function* drain(lines) {
		for (const line of lines) {
			const trimmed = line.trim();
			if (!trimmed.startsWith("data:")) continue;
			const payload = trimmed.slice(5).trim();
			if (!payload || payload === "[DONE]") continue;
			try {
				yield JSON.parse(payload);
			} catch {}
		}
	}
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		buf += dec.decode(value, { stream: true });
		const lines = buf.split("\n");
		buf = lines.pop() ?? "";
		yield* drain(lines);
	}
	buf += dec.decode();
	if (buf) yield* drain([buf]);
}
function endpoint(baseUrl, path) {
	return `${baseUrl.replace(/\/+$/, "")}${path}`;
}
function headers(cfg) {
	return {
		"Content-Type": "application/json",
		...cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}` } : {}
	};
}
/** Chat Completions streaming for any OpenAI-compatible host. */
async function* streamOpenAiCompatible(cfg, req) {
	let res;
	try {
		res = await fetch(endpoint(cfg.baseUrl, "/chat/completions"), {
			method: "POST",
			headers: headers(cfg),
			body: JSON.stringify({
				model: req.model,
				messages: [{
					role: "system",
					content: req.system
				}, {
					role: "user",
					content: req.prompt
				}],
				[cfg.maxTokensField]: req.maxTokens,
				stream: true,
				stream_options: { include_usage: true }
			}),
			signal: req.signal
		});
	} catch (err) {
		if (req.signal?.aborted) throw err;
		throw new ProviderError(`Could not reach ${cfg.name}. Check the endpoint is running.`, 502);
	}
	if (!res.ok) {
		const body = await res.text().catch(() => "");
		throw new ProviderError(upstreamMessage(cfg.name, res.status, body), res.status === 404 ? 404 : 502);
	}
	let started = false;
	let usage = emptyUsage();
	let stopReason = null;
	for await (const chunk of iterateSse(res)) {
		if (!started) {
			started = true;
			yield {
				type: "start",
				model: chunk.model || req.model
			};
		}
		if (chunk.usage) usage = parseOpenAiUsage(chunk.usage);
		const choice = chunk.choices?.[0];
		if (choice?.finish_reason) stopReason = choice.finish_reason;
		const piece = choice?.delta?.content;
		if (piece) yield {
			type: "text",
			text: piece
		};
	}
	if (!started) yield {
		type: "start",
		model: req.model
	};
	yield {
		type: "end",
		usage,
		stopReason
	};
}
async function listOpenAiCompatibleModels(cfg) {
	const res = await fetch(endpoint(cfg.baseUrl, "/models"), { headers: headers(cfg) });
	if (!res.ok) {
		const body = await res.text().catch(() => "");
		throw new ProviderError(upstreamMessage(cfg.name, res.status, body));
	}
	return ((await res.json()).data ?? []).map((m) => m.id).filter((id) => typeof id === "string");
}
/**
* Server-only provider registry. Reads API keys from server environment
* variables and routes each request to its family's adapter. Keys never
* leave this module: callers only learn whether a provider is configured.
*/
var registry_exports = /* @__PURE__ */ __exportAll({
	completeChat: () => completeChat,
	isConfigured: () => isConfigured,
	listModels: () => listModels,
	openAiConfig: () => openAiConfig,
	providerStatuses: () => providerStatuses,
	streamChat: () => streamChat
});
function read(env, name) {
	if (!name) return null;
	const value = env[name]?.trim();
	return value ? value : null;
}
function splitModels(value) {
	return (value ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 50);
}
function isConfigured(id, env = process.env) {
	const meta = providerMeta(id);
	if (meta.baseUrlEnv && !read(env, meta.baseUrlEnv)) return false;
	return meta.keyOptional ? true : Boolean(read(env, meta.keyEnv));
}
function providerStatuses(env = process.env) {
	return PROVIDERS.map((p) => ({
		id: p.id,
		configured: isConfigured(p.id, env),
		envModels: p.modelsEnv ? splitModels(read(env, p.modelsEnv)) : []
	}));
}
function notConfigured(id) {
	const meta = providerMeta(id);
	const what = meta.baseUrlEnv ? `${meta.baseUrlEnv}` : meta.keyEnv;
	return new ProviderError(`${meta.name} is not set up on this server. Add ${what} to the server environment.`, 503);
}
function openAiConfig(id, env = process.env) {
	const meta = providerMeta(id);
	const baseUrl = meta.baseUrl ?? read(env, meta.baseUrlEnv);
	if (!baseUrl || !isConfigured(id, env)) throw notConfigured(id);
	return {
		name: meta.name,
		baseUrl,
		apiKey: read(env, meta.keyEnv),
		maxTokensField: meta.maxTokensField ?? "max_tokens"
	};
}
function requireKey(id, env) {
	const key = read(env, providerMeta(id).keyEnv);
	if (!key) throw notConfigured(id);
	return key;
}
async function* streamChat(req, env = process.env) {
	const family = providerMeta(req.provider).family;
	if (family === "anthropic") {
		const key = requireKey(req.provider, env);
		const { streamAnthropic } = await import("./anthropic-BI1HRTy3.mjs");
		yield* streamAnthropic(key, req);
	} else if (family === "gemini") {
		const key = requireKey(req.provider, env);
		const { streamGemini } = await import("./gemini-D4aD9Jk9.mjs");
		yield* streamGemini(key, req);
	} else yield* streamOpenAiCompatible(openAiConfig(req.provider, env), req);
}
/** Run a request to completion and collect the text. */
async function completeChat(req, env = process.env) {
	let text = "";
	let model = req.model;
	let usage = null;
	let fallbackFrom = null;
	for await (const event of streamChat(req, env)) if (event.type === "start") model = event.model;
	else if (event.type === "text") text += event.text;
	else if (event.type === "fallback") {
		fallbackFrom ??= event.from;
		model = event.to;
	} else if (event.type === "end") usage = event.usage;
	if (!usage) throw new ProviderError("The stream ended early.");
	return {
		text,
		model,
		usage,
		fallbackFrom
	};
}
async function listModels(id, env = process.env) {
	const meta = providerMeta(id);
	let ids;
	if (meta.family === "anthropic") {
		const { listAnthropicModels } = await import("./anthropic-BI1HRTy3.mjs");
		ids = await listAnthropicModels(requireKey(id, env));
	} else if (meta.family === "gemini") {
		const { listGeminiModels } = await import("./gemini-D4aD9Jk9.mjs");
		ids = await listGeminiModels(requireKey(id, env));
	} else ids = await listOpenAiCompatibleModels(openAiConfig(id, env));
	return [...new Set(ids)].sort().slice(0, 200);
}
//#endregion
export { parseGeminiUsage as a, parseAnthropicUsage as i, streamChat as n, iterateSse as r, registry_exports as t };
