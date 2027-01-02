import { i as upstreamMessage, r as emptyUsage, t as ProviderError } from "./chat-DCupMk28.mjs";
import { a as parseGeminiUsage, r as iterateSse } from "./registry-DMKcAjyo.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/gemini-D4aD9Jk9.js
var BASE = "https://generativelanguage.googleapis.com/v1beta";
/** Gemini 2.5 and 3 models think, and thinking counts toward maxOutputTokens. */
var THINKING_MODEL = /^gemini-(2\.5|[3-9])/;
/** `thinkingLevel` exists from Gemini 3; 2.5 models reject it. */
var HAS_THINKING_LEVEL = /^gemini-[3-9]/;
var GEMINI_THINKING_HEADROOM = 1024;
function geminiModelId(model) {
	return model.replace(/^models\//, "");
}
function geminiBody(req) {
	const id = geminiModelId(req.model);
	const thinks = THINKING_MODEL.test(id);
	return {
		system_instruction: { parts: [{ text: req.system }] },
		contents: [{
			role: "user",
			parts: [{ text: req.prompt }]
		}],
		generationConfig: {
			maxOutputTokens: req.maxTokens + (thinks ? GEMINI_THINKING_HEADROOM : 0),
			...HAS_THINKING_LEVEL.test(id) ? { thinkingConfig: { thinkingLevel: "low" } } : {}
		}
	};
}
/** Native generateContent streaming (`alt=sse`). */
async function* streamGemini(apiKey, req) {
	const id = geminiModelId(req.model);
	let res;
	try {
		res = await fetch(`${BASE}/models/${encodeURIComponent(id)}:streamGenerateContent?alt=sse`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"x-goog-api-key": apiKey
			},
			body: JSON.stringify(geminiBody(req)),
			signal: req.signal
		});
	} catch (err) {
		if (req.signal?.aborted) throw err;
		throw new ProviderError("Could not reach Gemini.", 502);
	}
	if (!res.ok) {
		const body = await res.text().catch(() => "");
		throw new ProviderError(upstreamMessage("Gemini", res.status, body), res.status === 404 ? 404 : 502);
	}
	let started = false;
	let sawText = false;
	let usage = emptyUsage();
	let stopReason = null;
	let blocked = null;
	for await (const chunk of iterateSse(res)) {
		if (!started) {
			started = true;
			yield {
				type: "start",
				model: chunk.modelVersion || id
			};
		}
		if (chunk.usageMetadata) usage = parseGeminiUsage(chunk.usageMetadata);
		if (chunk.promptFeedback?.blockReason) blocked = chunk.promptFeedback.blockReason;
		const cand = chunk.candidates?.[0];
		if (cand?.finishReason) stopReason = cand.finishReason;
		for (const part of cand?.content?.parts ?? []) {
			if (part.thought || !part.text) continue;
			sawText = true;
			yield {
				type: "text",
				text: part.text
			};
		}
	}
	if (!sawText && (blocked || stopReason === "SAFETY" || stopReason === "PROHIBITED_CONTENT")) throw new ProviderError(`Gemini declined this prompt (${blocked ?? stopReason}).`, 422);
	if (!sawText && stopReason === "MAX_TOKENS") throw new ProviderError("The model spent its whole token budget before answering. Raise Max tokens and try again.", 422);
	if (!started) yield {
		type: "start",
		model: id
	};
	yield {
		type: "end",
		usage,
		stopReason
	};
}
async function listGeminiModels(apiKey) {
	const res = await fetch(`${BASE}/models?pageSize=200`, { headers: { "x-goog-api-key": apiKey } });
	if (!res.ok) {
		const body = await res.text().catch(() => "");
		throw new ProviderError(upstreamMessage("Gemini", res.status, body));
	}
	return ((await res.json()).models ?? []).filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent")).map((m) => typeof m.name === "string" ? geminiModelId(m.name) : "").filter(Boolean);
}
//#endregion
export { listGeminiModels, streamGemini };
