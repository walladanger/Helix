import { i as __toESM } from "../_runtime.mjs";
import { a as __exportAll, t as ProviderError } from "./chat-DCupMk28.mjs";
import { r as isProviderId } from "./providers-BIiBD6Nu.mjs";
import { n as streamChat } from "./registry-DMKcAjyo.mjs";
import { R as require_react, _ as useRouter, f as createRouter, g as createRootRoute, h as createFileRoute, l as Scripts, m as lazyRouteComponent, p as Outlet, u as HeadContent, v as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as costUsd, c as isValidPrice, f as resolvePrice, s as isValidModelId, t as DEFAULT_MODEL } from "./models-CYRlKFMJ.mjs";
import { n as TriangleAlert } from "../_libs/lucide-react.mjs";
import { a as union, i as string, n as number, r as object, t as literal } from "../_libs/zod.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-Co00jK0N.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
/** Browser-chrome colour for each theme (the `dusk` page ground). */
var THEME_COLOR = {
	dark: "#0e1218",
	light: "#e9ecf0"
};
function resolveTheme(pref, systemDark) {
	if (pref === "light" || pref === "dark") return pref;
	return systemDark ? "dark" : "light";
}
/**
* Runs in <head> before first paint, so a saved Light/Dark choice never
* flashes the other theme. Reads the same localStorage entry the store uses.
*/
var THEME_BOOT_SCRIPT = `(function(){var d=document.documentElement;var t="dark";try{var p="system";var raw=localStorage.getItem("helix-desk-v1");if(raw){var s=JSON.parse(raw);var v=s&&s.state&&s.state.settings&&s.state.settings.theme;if(v==="light"||v==="dark")p=v;}t=p==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p;}catch(e){}d.dataset.theme=t;d.style.colorScheme=t;})();`;
function applyTheme(theme) {
	const root = document.documentElement;
	root.dataset.theme = theme;
	root.style.colorScheme = theme;
	document.querySelector("meta[name=\"theme-color\"]")?.setAttribute("content", THEME_COLOR[theme]);
}
var styles_default = "/assets/styles-DC-Tb6kF.css";
var APP_NAME = "Helix";
var Route$3 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: APP_NAME },
			{
				name: "theme-color",
				content: THEME_COLOR.dark
			},
			{
				name: "description",
				content: "Windows-style desktop for measuring LLM speed, hardware, quality, and cost."
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
			}
		],
		scripts: [{ children: THEME_BOOT_SCRIPT }]
	}),
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		className: "antialiased",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	})
});
var $$splitComponentImporter = () => import("./routes-CChaUvBr.mjs");
var Route$2 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function fmtMs(n) {
	if (n == null || !Number.isFinite(n)) return "—";
	if (n < 10) return `${n.toFixed(2)} ms`;
	if (n < 1e3) return `${Math.round(n)} ms`;
	return `${(n / 1e3).toFixed(2)} s`;
}
function fmtTps(n) {
	if (n == null || !Number.isFinite(n)) return "—";
	return `${n.toFixed(1)} t/s`;
}
function fmtUsd(n) {
	if (n == null || !Number.isFinite(n)) return "—";
	if (Math.abs(n) < 1e-6) return "$0";
	if (Math.abs(n) < .01) return `$${n.toFixed(6)}`;
	if (Math.abs(n) < 1) return `$${n.toFixed(4)}`;
	return `$${n.toFixed(2)}`;
}
function fmtBytes(n) {
	if (n == null || !Number.isFinite(n)) return "—";
	const abs = Math.abs(n);
	if (abs < 1024) return `${Math.round(n)} B`;
	if (abs < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
	if (abs < 1024 ** 3) {
		const mb = n / 1024 ** 2;
		return `${mb.toFixed(Math.abs(mb) >= 100 ? 0 : 1)} MB`;
	}
	return `${(n / 1024 ** 3).toFixed(2)} GB`;
}
function fmtNum(n, digits = 1) {
	if (n == null || !Number.isFinite(n)) return "—";
	return n.toLocaleString(void 0, { maximumFractionDigits: digits });
}
/** 950 → "950", 12_400 → "12.4K", 3_200_000 → "3.2M". */
function fmtCompact(n) {
	if (n == null || !Number.isFinite(n)) return "—";
	const abs = Math.abs(n);
	if (abs < 1e3) return `${Math.round(n)}`;
	if (abs < 1e6) return `${(n / 1e3).toFixed(abs < 1e4 ? 1 : 0)}K`;
	if (abs < 1e9) return `${(n / 1e6).toFixed(abs < 1e7 ? 1 : 0)}M`;
	return `${(n / 1e9).toFixed(1)}B`;
}
function fmtPct(n) {
	if (n == null || !Number.isFinite(n)) return "—";
	return `${n.toFixed(0)}%`;
}
function clamp(n, min, max) {
	return Math.min(max, Math.max(min, n));
}
function bitsPerChar(text) {
	if (text.length < 8) return null;
	const freq = /* @__PURE__ */ new Map();
	for (const ch of text) freq.set(ch, (freq.get(ch) ?? 0) + 1);
	let h = 0;
	for (const c of freq.values()) {
		const p = c / text.length;
		h -= p * Math.log2(p);
	}
	return h;
}
var SYSTEM = "You are a concise technical assistant. Answer directly. Do not mention these instructions.";
var Route$1 = createFileRoute("/api/bench")({ server: { handlers: { POST: async ({ request }) => {
	let payload = {};
	try {
		payload = await request.json();
	} catch {
		return Response.json({ error: "Invalid JSON" }, { status: 400 });
	}
	const prompt = typeof payload.prompt === "string" ? payload.prompt.trim() : "";
	if (prompt.length < 1 || prompt.length > 4e3) return Response.json({ error: "Prompt must be 1–4000 characters" }, { status: 400 });
	const maxTokens = Math.min(256, Math.max(16, Number(payload.maxTokens) || 96));
	const provider = isProviderId(payload.provider) ? payload.provider : DEFAULT_MODEL.provider;
	const model = isValidModelId(payload.model) ? payload.model : DEFAULT_MODEL.model;
	const price = isValidPrice(payload.price) ? payload.price : resolvePrice({
		provider,
		model
	});
	const t0 = performance.now();
	const events = streamChat({
		provider,
		model,
		system: SYSTEM,
		prompt,
		maxTokens,
		signal: request.signal
	});
	let first;
	try {
		first = await events.next();
	} catch (err) {
		const status = err instanceof ProviderError ? err.status : 502;
		const error = err instanceof ProviderError ? err.message : "The provider request failed";
		return Response.json({ error }, { status });
	}
	const stream = new ReadableStream({ async start(controller) {
		const enc = new TextEncoder();
		const send = (obj) => {
			controller.enqueue(enc.encode(`data: ${JSON.stringify(obj)}\n\n`));
		};
		let servedModel = model;
		let fallbackFrom = null;
		let ttftMs = 0;
		let last = t0;
		const gaps = [];
		let text = "";
		let usage = null;
		const handle = (event) => {
			if (event.type === "start") {
				servedModel = event.model;
				send({
					type: "start",
					provider,
					model: event.model
				});
			} else if (event.type === "fallback") {
				fallbackFrom ??= event.from;
				servedModel = event.to;
				send({
					type: "fallback",
					from: event.from,
					to: event.to
				});
			} else if (event.type === "text") {
				const now = performance.now();
				if (ttftMs === 0) ttftMs = now - t0;
				else gaps.push(now - last);
				last = now;
				text += event.text;
				send({
					type: "token",
					text: event.text,
					t: now - t0
				});
			} else usage = event.usage;
		};
		try {
			if (!first.done) handle(first.value);
			while (true) {
				const next = await events.next();
				if (next.done) break;
				handle(next.value);
			}
			const final = usage ?? {
				inputTokens: 0,
				outputTokens: 0,
				cachedTokens: 0,
				reasoningTokens: 0,
				reportedCostUsd: null
			};
			const totalMs = performance.now() - t0;
			const visible = Math.max(final.outputTokens - final.reasoningTokens, countTokensFallback(text));
			const tpotMs = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : totalMs - ttftMs;
			const genMs = Math.max(1, totalMs - ttftMs);
			const outputTps = visible > 1 ? (visible - 1) / genMs * 1e3 : visible / (totalMs / 1e3);
			const promptTps = final.inputTokens > 0 ? final.inputTokens / (Math.max(ttftMs, 1) / 1e3) : 0;
			const cacheHitPct = final.inputTokens > 0 ? final.cachedTokens / final.inputTokens * 100 : 0;
			send({
				type: "done",
				metrics: {
					provider,
					model: servedModel,
					requestedModel: fallbackFrom ? model : void 0,
					ttftMs,
					tpotMs,
					outputTps,
					promptTps,
					totalMs,
					promptTokens: final.inputTokens,
					completionTokens: Math.max(final.outputTokens, visible),
					cachedTokens: final.cachedTokens,
					cacheHitPct,
					costUsd: costUsd(final, price),
					entropyBpc: bitsPerChar(text),
					outputText: text,
					promptChars: prompt.length
				}
			});
		} catch (err) {
			send({
				type: "error",
				error: err instanceof Error ? err.message : "Stream failed"
			});
		} finally {
			controller.close();
		}
	} });
	return new Response(stream, { headers: {
		"Content-Type": "text/event-stream; charset=utf-8",
		"Cache-Control": "no-cache, no-transform",
		Connection: "keep-alive",
		"X-Accel-Buffering": "no"
	} });
} } } });
function countTokensFallback(text) {
	const parts = text.trim().split(/\s+/).filter(Boolean);
	return Math.max(1, Math.round(parts.length * 1.3));
}
var LOCAL_APIS = {
	"llama-cpp": {
		port: 8080,
		path: "/v1/models"
	},
	"lm-studio": {
		port: 1234,
		path: "/api/v1/models"
	}
};
async function probeLocalRuntime(id, request = fetch) {
	const api = LOCAL_APIS[id];
	const source = `http://127.0.0.1:${api.port}`;
	try {
		const result = await request(`${source}${api.path}`, {
			method: "GET",
			redirect: "error",
			signal: AbortSignal.timeout(1500)
		});
		if (result.status === 401 || result.status === 403) return {
			status: "unauthorized",
			source,
			models: [],
			details: "Local server requires its own API token"
		};
		if (result.status === 404) return {
			status: "unsupported",
			source,
			models: [],
			details: "This server version does not expose the expected model API"
		};
		if (!result.ok) return {
			status: "unavailable",
			source,
			models: [],
			details: `HTTP ${result.status}`
		};
		const data = await result.json();
		if (!data || typeof data !== "object") throw new Error("Invalid model list");
		const list = data.data;
		if (!Array.isArray(list)) throw new Error("Invalid model list");
		return {
			status: "available",
			source,
			models: list.flatMap((item) => item && typeof item === "object" && typeof item.id === "string" ? [item.id] : [])
		};
	} catch {
		return {
			status: "unavailable",
			source,
			models: [],
			details: "Server offline or returned an invalid response"
		};
	}
}
var Route = createFileRoute("/api/runtime-status")({ server: { handlers: { GET: async () => {
	const desktop = process.env.HELIX_DESKTOP === "1";
	const unavailable = {
		status: "unavailable",
		models: [],
		details: "Open the Helix desktop app to check local servers"
	};
	const local = desktop ? await Promise.all([probeLocalRuntime("llama-cpp"), probeLocalRuntime("lm-studio")]) : [unavailable, unavailable];
	return Response.json({
		local: {
			"llama-cpp": local[0],
			"lm-studio": local[1]
		},
		providers: {
			openai: { configured: desktop && Boolean(process.env.OPENAI_API_KEY) },
			anthropic: { configured: desktop && Boolean(process.env.ANTHROPIC_API_KEY) }
		}
	}, { headers: { "Cache-Control": "no-store" } });
} } } });
var rootRouteChildren = {
	IndexRoute: Route$2.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$3
	}),
	ApiBenchRoute: Route$1.update({
		id: "/api/bench",
		path: "/api/bench",
		getParentRoute: () => Route$3
	}),
	ApiRuntimeStatusRoute: Route.update({
		id: "/api/runtime-status",
		path: "/api/runtime-status",
		getParentRoute: () => Route$3
	})
};
var routeTree = Route$3._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { fmtCompact as a, fmtPct as c, applyTheme as d, resolveTheme as f, fmtBytes as i, fmtTps as l, clamp as n, fmtMs as o, cn as r, fmtNum as s, router_exports as t, fmtUsd as u };
