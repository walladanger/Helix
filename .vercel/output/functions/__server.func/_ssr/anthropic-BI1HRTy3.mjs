import { i as upstreamMessage, t as ProviderError } from "./chat-DCupMk28.mjs";
import { i as parseAnthropicUsage } from "./registry-DMKcAjyo.mjs";
import { t as Anthropic } from "../_libs/@anthropic-ai/sdk+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/anthropic-BI1HRTy3.js
/**
* Current-generation Claude models think by default (adaptive thinking), and
* thinking tokens count toward `max_tokens`. Probes run them at low effort
* and add headroom so the visible answer is not cut off.
*/
var THINKS_BY_DEFAULT = /^claude-(fable-5|mythos-5|opus-5|sonnet-5|haiku-5)/;
var THINKING_HEADROOM = 1024;
/** Models that accept server-side refusal fallbacks (`fallbacks: "default"`). */
var SERVER_FALLBACK = /^claude-(fable-5|mythos-5|opus-5)|^claude-sonnet-5-5$/;
function anthropicParams(req) {
	const thinks = THINKS_BY_DEFAULT.test(req.model);
	const fallback = SERVER_FALLBACK.test(req.model);
	return {
		model: req.model,
		max_tokens: req.maxTokens + (thinks ? THINKING_HEADROOM : 0),
		system: req.system,
		messages: [{
			role: "user",
			content: req.prompt
		}],
		...thinks ? { output_config: { effort: "low" } } : {},
		...fallback ? {
			betas: ["server-side-fallback-2026-07-01"],
			fallbacks: "default"
		} : {}
	};
}
function toProviderError(err, model) {
	if (err instanceof Anthropic.AuthenticationError) return new ProviderError("Anthropic rejected the API key. Check ANTHROPIC_API_KEY.", 401);
	if (err instanceof Anthropic.NotFoundError) return new ProviderError(`Anthropic has no model "${model}". Pick another in Settings.`, 404);
	if (err instanceof Anthropic.RateLimitError) return new ProviderError("Anthropic rate limit reached. Try again shortly.", 429);
	if (err instanceof Anthropic.APIConnectionError) return new ProviderError("Could not reach Anthropic.", 502);
	if (err instanceof Anthropic.APIError) return new ProviderError(upstreamMessage("Anthropic", err.status ?? 502, JSON.stringify(err.error ?? {})));
	return err;
}
/** Native Messages API streaming through the official SDK. */
async function* streamAnthropic(apiKey, req) {
	const client = new Anthropic({
		apiKey,
		maxRetries: 1
	});
	let sawText = false;
	try {
		const stream = client.beta.messages.stream(anthropicParams(req), { signal: req.signal });
		for await (const event of stream) if (event.type === "message_start") yield {
			type: "start",
			model: event.message.model
		};
		else if (event.type === "content_block_start" && event.content_block.type === "fallback") yield {
			type: "fallback",
			from: event.content_block.from.model,
			to: event.content_block.to.model
		};
		else if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
			sawText = true;
			yield {
				type: "text",
				text: event.delta.text
			};
		}
		const final = await stream.finalMessage();
		if (final.stop_reason === "refusal") {
			const category = final.stop_details?.category;
			throw new ProviderError(`The model declined this prompt${category ? ` (${category})` : ""}.`, 422);
		}
		if (final.stop_reason === "max_tokens" && !sawText) throw new ProviderError("The model spent its whole token budget before answering. Raise Max tokens and try again.", 422);
		yield {
			type: "end",
			usage: parseAnthropicUsage(final.usage),
			stopReason: final.stop_reason
		};
	} catch (err) {
		throw toProviderError(err, req.model);
	}
}
async function listAnthropicModels(apiKey) {
	const client = new Anthropic({
		apiKey,
		maxRetries: 1
	});
	const ids = [];
	try {
		for await (const model of client.models.list()) {
			ids.push(model.id);
			if (ids.length >= 200) break;
		}
	} catch (err) {
		throw toProviderError(err, "");
	}
	return ids;
}
//#endregion
export { listAnthropicModels, streamAnthropic };
