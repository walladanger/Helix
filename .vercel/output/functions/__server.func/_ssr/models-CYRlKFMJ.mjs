//#region node_modules/.nitro/vite/services/ssr/assets/models-CYRlKFMJ.js
/**
* Suggested models. Only ids and prices Helix can vouch for are listed;
* any other id works too (type it in Settings or load the provider's live
* list), and its price stays "not set" until you enter one.
*/
var MODELS = [
	{
		provider: "xai",
		id: "grok-4.5",
		label: "Grok 4.5",
		price: {
			inputPerM: 2,
			outputPerM: 6,
			cachedPerM: .5
		},
		context: 5e5
	},
	{
		provider: "xai",
		id: "grok-4.7",
		label: "Grok 4.7",
		price: {
			inputPerM: 2,
			outputPerM: 6,
			cachedPerM: .5
		},
		context: 5e5
	},
	{
		provider: "anthropic",
		id: "claude-opus-5-5",
		label: "Claude Opus 5.5",
		price: {
			inputPerM: 4,
			outputPerM: 20,
			cachedPerM: .2
		},
		context: 1e6
	},
	{
		provider: "anthropic",
		id: "claude-sonnet-5-5",
		label: "Claude Sonnet 5.5",
		price: {
			inputPerM: 2,
			outputPerM: 10,
			cachedPerM: .1
		},
		context: 1e6
	},
	{
		provider: "anthropic",
		id: "claude-haiku-5-5",
		label: "Claude Haiku 5.5",
		price: {
			inputPerM: .1,
			outputPerM: .5,
			cachedPerM: null
		},
		context: 1e6
	},
	{
		provider: "gemini",
		id: "gemini-3.8-flash",
		label: "Gemini 3.8 Flash",
		price: null,
		context: null
	}
];
var DEFAULT_MODEL = {
	provider: "xai",
	model: "grok-4.5"
};
/** Model ids are opaque to Helix: allow anything printable up to 200 chars. */
function isValidModelId(value) {
	return typeof value === "string" && value.length > 0 && value.length <= 200 && /^[\x21-\x7e]+$/.test(value);
}
function catalogModel(provider, id) {
	return MODELS.find((m) => m.provider === provider && m.id === id);
}
function modelsFor(provider) {
	return MODELS.filter((m) => m.provider === provider);
}
function modelLabel(ref) {
	return catalogModel(ref.provider, ref.model)?.label ?? ref.model;
}
/** Key for user-entered price overrides. */
function priceKey(ref) {
	return `${ref.provider}|${ref.model}`;
}
function isValidPrice(value) {
	if (!value || typeof value !== "object") return false;
	const p = value;
	const ok = (n) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n < 1e4;
	return ok(p.inputPerM) && ok(p.outputPerM) && (p.cachedPerM === null || ok(p.cachedPerM));
}
/** A user override wins over the catalog; null means pricing is not set. */
function resolvePrice(ref, overrides = {}) {
	return overrides[priceKey(ref)] ?? catalogModel(ref.provider, ref.model)?.price ?? null;
}
/** Provider-reported cost first, then list price; null when neither is known. */
function costUsd(usage, price) {
	if (usage.reportedCostUsd != null) return usage.reportedCostUsd;
	if (!price) return null;
	const cached = Math.min(usage.cachedTokens, usage.inputTokens);
	return Math.max(0, usage.inputTokens - cached) / 1e6 * price.inputPerM + cached / 1e6 * (price.cachedPerM ?? price.inputPerM) + usage.outputTokens / 1e6 * price.outputPerM;
}
var GPU_PROFILES = [
	{
		id: "h100",
		name: "H100 80GB",
		vramGB: 80,
		tdpW: 700,
		bandwidthTBps: 3.35,
		smCount: 132
	},
	{
		id: "h200",
		name: "H200 141GB",
		vramGB: 141,
		tdpW: 700,
		bandwidthTBps: 4.8,
		smCount: 132
	},
	{
		id: "b200",
		name: "B200 192GB",
		vramGB: 192,
		tdpW: 1e3,
		bandwidthTBps: 8,
		smCount: 148
	},
	{
		id: "a100",
		name: "A100 80GB",
		vramGB: 80,
		tdpW: 400,
		bandwidthTBps: 2.039,
		smCount: 108
	},
	{
		id: "4090",
		name: "RTX 4090 24GB",
		vramGB: 24,
		tdpW: 450,
		bandwidthTBps: 1.008,
		smCount: 128
	},
	{
		id: "5090",
		name: "RTX 5090 32GB",
		vramGB: 32,
		tdpW: 575,
		bandwidthTBps: 1.792,
		smCount: 170
	}
];
function gpuMeta(id) {
	return GPU_PROFILES.find((g) => g.id === id) ?? GPU_PROFILES[0];
}
/**
* Serving-side transformer estimates. Hosted model internals are not
* public; these are labeled as estimates and used only for KV / VRAM math.
*/
var SERVING_ARCH = {
	nLayers: 64,
	nKvHeads: 8,
	headDim: 128,
	hiddenSize: 8192,
	bytes: 2,
	weightGB: 72,
	label: "Estimated MoE serving profile (GQA)"
};
//#endregion
export { costUsd as a, isValidPrice as c, priceKey as d, resolvePrice as f, catalogModel as i, modelLabel as l, GPU_PROFILES as n, gpuMeta as o, SERVING_ARCH as r, isValidModelId as s, DEFAULT_MODEL as t, modelsFor as u };
