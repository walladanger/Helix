//#region node_modules/.nitro/vite/services/ssr/assets/chat-DCupMk28.js
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var chat_exports = /* @__PURE__ */ __exportAll({
	ProviderError: () => ProviderError,
	emptyUsage: () => emptyUsage,
	upstreamMessage: () => upstreamMessage
});
/** A failure worth showing the person running the probe. */
var ProviderError = class extends Error {
	status;
	constructor(message, status = 502) {
		super(message);
		this.name = "ProviderError";
		this.status = status;
	}
};
/**
* Turn an upstream error body into one short, safe line: prefer the API's
* own message, cap the length, and mask anything shaped like a credential.
*/
function upstreamMessage(providerName, status, body) {
	let detail = body.trim();
	try {
		const parsed = JSON.parse(body);
		const candidate = typeof parsed.error === "string" ? parsed.error : typeof parsed.error?.message === "string" ? parsed.error.message : typeof parsed.message === "string" ? parsed.message : null;
		if (candidate) detail = candidate;
	} catch {}
	detail = detail.replace(/[A-Za-z0-9_\-.]{28,}/g, "…").slice(0, 180);
	return `${providerName} error ${status}${detail ? `: ${detail}` : ""}`;
}
function emptyUsage() {
	return {
		inputTokens: 0,
		outputTokens: 0,
		cachedTokens: 0,
		reasoningTokens: 0,
		reportedCostUsd: null
	};
}
//#endregion
export { __exportAll as a, upstreamMessage as i, chat_exports as n, emptyUsage as r, ProviderError as t };
