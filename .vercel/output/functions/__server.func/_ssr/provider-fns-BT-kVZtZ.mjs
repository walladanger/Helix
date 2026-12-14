import { r as isProviderId } from "./providers-BIiBD6Nu.mjs";
import { t as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-A6pJPYTF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/provider-fns-BT-kVZtZ.js
/** Which providers have credentials on this server. Never returns a key. */
var getProviderStatus_createServerFn_handler = createServerRpc({
	id: "e462ecfa372f3839e93f4556613f1f612a049563d984a2fd1026165acd50079f",
	name: "getProviderStatus",
	filename: "src/lib/llm/provider-fns.ts"
}, (opts) => getProviderStatus.__executeServer(opts));
var getProviderStatus = createServerFn({ method: "GET" }).handler(getProviderStatus_createServerFn_handler, async () => {
	const { providerStatuses } = await import("./registry-DMKcAjyo.mjs").then((n) => n.t);
	return providerStatuses();
});
var listProviderModels_createServerFn_handler = createServerRpc({
	id: "2a9ccb676764be6e0ddea48af89bdee7928136f716ecdaa35f22726aa721eabc",
	name: "listProviderModels",
	filename: "src/lib/llm/provider-fns.ts"
}, (opts) => listProviderModels.__executeServer(opts));
var listProviderModels = createServerFn({ method: "POST" }).validator((input) => {
	if (!isProviderId(input?.provider)) throw new Error("Unknown provider");
	return { provider: input.provider };
}).handler(listProviderModels_createServerFn_handler, async ({ data }) => {
	const { listModels } = await import("./registry-DMKcAjyo.mjs").then((n) => n.t);
	const { ProviderError } = await import("./chat-DCupMk28.mjs").then((n) => n.n);
	try {
		return {
			ok: true,
			models: await listModels(data.provider)
		};
	} catch (err) {
		return {
			ok: false,
			error: err instanceof ProviderError ? err.message : "Could not load models"
		};
	}
});
//#endregion
export { getProviderStatus_createServerFn_handler, listProviderModels_createServerFn_handler };
