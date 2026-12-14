//#region node_modules/.nitro/vite/services/ssr/assets/providers-BIiBD6Nu.js
var PROVIDERS = [
	{
		id: "xai",
		name: "xAI",
		family: "openai",
		monogram: "XA",
		keyEnv: "XAI_API_KEY",
		baseUrl: "https://api.x.ai/v1"
	},
	{
		id: "openai",
		name: "OpenAI",
		family: "openai",
		monogram: "OA",
		keyEnv: "OPENAI_API_KEY",
		baseUrl: "https://api.openai.com/v1",
		maxTokensField: "max_completion_tokens"
	},
	{
		id: "openrouter",
		name: "OpenRouter",
		family: "openai",
		monogram: "OR",
		keyEnv: "OPENROUTER_API_KEY",
		baseUrl: "https://openrouter.ai/api/v1"
	},
	{
		id: "groq",
		name: "Groq",
		family: "openai",
		monogram: "GQ",
		keyEnv: "GROQ_API_KEY",
		baseUrl: "https://api.groq.com/openai/v1"
	},
	{
		id: "custom",
		name: "Custom endpoint",
		family: "openai",
		monogram: "CU",
		keyEnv: "CUSTOM_OPENAI_API_KEY",
		keyOptional: true,
		baseUrlEnv: "CUSTOM_OPENAI_BASE_URL",
		modelsEnv: "CUSTOM_OPENAI_MODELS"
	},
	{
		id: "anthropic",
		name: "Anthropic",
		family: "anthropic",
		monogram: "AN",
		keyEnv: "ANTHROPIC_API_KEY"
	},
	{
		id: "gemini",
		name: "Google Gemini",
		family: "gemini",
		monogram: "GE",
		keyEnv: "GEMINI_API_KEY"
	}
];
/** The three families the usage donut always shows, in series order. */
var FAMILIES = [
	{
		id: "openai",
		label: "OpenAI-compatible",
		series: 1
	},
	{
		id: "anthropic",
		label: "Anthropic",
		series: 2
	},
	{
		id: "gemini",
		label: "Gemini",
		series: 3
	}
];
function isProviderId(value) {
	return typeof value === "string" && PROVIDERS.some((p) => p.id === value);
}
function providerMeta(id) {
	return PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];
}
//#endregion
export { providerMeta as i, PROVIDERS as n, isProviderId as r, FAMILIES as t };
