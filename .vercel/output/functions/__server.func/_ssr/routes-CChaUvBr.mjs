import { i as __toESM } from "../_runtime.mjs";
import { i as providerMeta, n as PROVIDERS$1, r as isProviderId, t as FAMILIES } from "./providers-BIiBD6Nu.mjs";
import { R as require_react, v as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { d as priceKey, f as resolvePrice, i as catalogModel, l as modelLabel, n as GPU_PROFILES, o as gpuMeta, r as SERVING_ARCH, s as isValidModelId, t as DEFAULT_MODEL, u as modelsFor } from "./models-CYRlKFMJ.mjs";
import { a as Settings2, c as Minus, d as LayoutDashboard, f as Gauge, h as Activity, i as Square, l as MemoryStick, m as Cpu, o as Search, p as FlaskConical, r as Trash2, s as Power, t as X, u as Leaf } from "../_libs/lucide-react.mjs";
import { a as fmtCompact, c as fmtPct, d as applyTheme, f as resolveTheme, i as fmtBytes, l as fmtTps, n as clamp, o as fmtMs, r as cn, s as fmtNum, u as fmtUsd } from "./router-Co00jK0N.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
import { a as Area, c as ReferenceLine, i as XAxis, l as ResponsiveContainer, n as LineChart, o as Line, r as YAxis, s as CartesianGrid, t as AreaChart, u as Tooltip } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CChaUvBr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Button({ variant = "primary", className, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: cn("inline-flex h-11 items-center justify-center gap-2 rounded-sm px-3.5 text-sm font-medium", "transition-[transform,background-color,color,opacity] duration-150 ease-out", "active:not-disabled:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40", variant === "primary" && "bg-accent text-accent-fg hover:bg-ink", variant === "ghost" && "bg-ink/10 text-ink hover:bg-ink/16", variant === "quiet" && "bg-transparent text-muted hover:bg-ink/10 hover:text-ink", className),
		...props
	});
}
async function runBench(opts) {
	const res = await fetch("/api/bench", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			prompt: opts.prompt,
			provider: opts.provider,
			model: opts.model,
			price: opts.price ?? void 0,
			maxTokens: opts.maxTokens ?? 96
		}),
		signal: opts.signal
	});
	if (!res.ok) {
		const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
		throw new Error(err.error || `HTTP ${res.status}`);
	}
	if (!res.body) throw new Error("No stream");
	const reader = res.body.getReader();
	const dec = new TextDecoder();
	let buf = "";
	let metrics = null;
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		buf += dec.decode(value, { stream: true });
		const chunks = buf.split("\n\n");
		buf = chunks.pop() ?? "";
		for (const block of chunks) {
			const line = block.split("\n").find((l) => l.startsWith("data:"));
			if (!line) continue;
			const payload = JSON.parse(line.slice(5).trim());
			if (payload.type === "start") opts.live?.onStart?.(payload.model);
			if (payload.type === "token") opts.live?.onToken(payload.text);
			if (payload.type === "fallback") opts.live?.onFallback?.(payload.from, payload.to);
			if (payload.type === "error") throw new Error(payload.error);
			if (payload.type === "done") metrics = {
				...payload.metrics,
				provider: payload.metrics.provider ?? opts.provider,
				id: crypto.randomUUID(),
				at: Date.now()
			};
		}
	}
	if (!metrics) throw new Error("Incomplete bench stream");
	return metrics;
}
function emptyUsage() {
	return Object.fromEntries(PROVIDERS$1.map((p) => [p.id, {
		calls: 0,
		inputTokens: 0,
		outputTokens: 0,
		costUsd: 0,
		unpricedCalls: 0
	}]));
}
var DEFAULT_SETTINGS = {
	provider: DEFAULT_MODEL.provider,
	model: DEFAULT_MODEL.model,
	gpu: "h100",
	kwhUsd: .14,
	carbonGPerKwh: 385,
	theme: "system",
	prices: {}
};
var DEFAULTS = {
	dashboard: {
		id: "dashboard",
		x: 108,
		y: 24,
		w: 960,
		h: 640
	},
	telemetry: {
		id: "telemetry",
		x: 124,
		y: 28,
		w: 900,
		h: 600
	},
	bench: {
		id: "bench",
		x: 150,
		y: 48,
		w: 700,
		h: 540
	},
	eval: {
		id: "eval",
		x: 168,
		y: 40,
		w: 740,
		h: 560
	},
	hardware: {
		id: "hardware",
		x: 140,
		y: 44,
		w: 780,
		h: 540
	},
	cost: {
		id: "cost",
		x: 160,
		y: 56,
		w: 680,
		h: 520
	},
	settings: {
		id: "settings",
		x: 200,
		y: 64,
		w: 480,
		h: 500
	},
	recycle: {
		id: "recycle",
		x: 220,
		y: 80,
		w: 400,
		h: 300
	}
};
function bump(win, z) {
	return {
		...win,
		z,
		minimized: false
	};
}
var useDesk = create()(persist((set, get) => ({
	windows: [{
		...DEFAULTS.dashboard,
		z: 20,
		minimized: false,
		maximized: false
	}],
	focused: "dashboard",
	startOpen: false,
	flyout: "none",
	asleep: false,
	search: "",
	zTop: 20,
	settings: DEFAULT_SETTINGS,
	history: [],
	quality: null,
	liveText: "",
	liveRunning: false,
	liveError: null,
	host: null,
	notice: null,
	usage: emptyUsage(),
	providerStatus: null,
	liveModels: {},
	openApp: (id) => {
		const { windows, zTop } = get();
		const existing = windows.find((w) => w.id === id);
		const z = zTop + 1;
		if (existing) {
			set({
				windows: windows.map((w) => w.id === id ? bump(w, z) : w),
				focused: id,
				zTop: z,
				startOpen: false
			});
			return;
		}
		set({
			windows: [...windows, {
				...DEFAULTS[id],
				z,
				minimized: false,
				maximized: false
			}],
			focused: id,
			zTop: z,
			startOpen: false
		});
	},
	closeApp: (id) => {
		const windows = get().windows.filter((w) => w.id !== id);
		set({
			windows,
			focused: windows.at(-1)?.id ?? null
		});
	},
	focusApp: (id) => {
		const z = get().zTop + 1;
		set({
			windows: get().windows.map((w) => w.id === id ? {
				...w,
				z,
				minimized: false
			} : w),
			focused: id,
			zTop: z,
			startOpen: false,
			flyout: "none"
		});
	},
	toggleMin: (id) => {
		const win = get().windows.find((w) => w.id === id);
		if (!win) return;
		if (win.minimized) {
			get().focusApp(id);
			return;
		}
		const rest = get().windows.filter((w) => w.id !== id && !w.minimized);
		set({
			windows: get().windows.map((w) => w.id === id ? {
				...w,
				minimized: true
			} : w),
			focused: rest.sort((a, b) => b.z - a.z)[0]?.id ?? null
		});
	},
	toggleMax: (id) => {
		set({
			windows: get().windows.map((w) => w.id === id ? {
				...w,
				maximized: !w.maximized,
				minimized: false
			} : w),
			focused: id
		});
	},
	moveApp: (id, x, y) => {
		set({ windows: get().windows.map((w) => w.id === id ? {
			...w,
			x,
			y
		} : w) });
	},
	resizeApp: (id, w, h) => {
		set({ windows: get().windows.map((win) => win.id === id ? {
			...win,
			w: Math.max(360, w),
			h: Math.max(240, h)
		} : win) });
	},
	setStart: (open) => set({
		startOpen: open,
		flyout: open ? "none" : get().flyout
	}),
	setFlyout: (f) => set({
		flyout: f,
		startOpen: false
	}),
	setAsleep: (v) => set({
		asleep: v,
		startOpen: false,
		flyout: "none"
	}),
	setSearch: (v) => set({ search: v }),
	patchSettings: (p) => set({ settings: {
		...get().settings,
		...p
	} }),
	pushRun: (m) => {
		set({
			history: [m, ...get().history].slice(0, 40),
			notice: `Probe complete · ${m.outputTps.toFixed(1)} t/s · TTFT ${Math.round(m.ttftMs)} ms`
		});
		get().recordUsage(m.provider, {
			inputTokens: m.promptTokens,
			outputTokens: m.completionTokens,
			costUsd: m.costUsd
		});
	},
	setQuality: (q) => set({ quality: q }),
	setLive: (p) => set({
		liveText: p.text ?? get().liveText,
		liveRunning: p.running ?? get().liveRunning,
		liveError: p.error === void 0 ? get().liveError : p.error
	}),
	setHost: (h) => set({ host: h }),
	setNotice: (n) => set({ notice: n }),
	clearHistory: () => set({
		history: [],
		quality: null,
		notice: "History cleared"
	}),
	recordUsage: (provider, u) => {
		if (!isProviderId(provider)) return;
		const usage = get().usage;
		const prev = usage[provider] ?? emptyUsage()[provider];
		set({ usage: {
			...usage,
			[provider]: {
				calls: prev.calls + 1,
				inputTokens: prev.inputTokens + Math.max(0, u.inputTokens),
				outputTokens: prev.outputTokens + Math.max(0, u.outputTokens),
				costUsd: prev.costUsd + (u.costUsd ?? 0),
				unpricedCalls: prev.unpricedCalls + (u.costUsd == null ? 1 : 0)
			}
		} });
	},
	resetUsage: () => set({
		usage: emptyUsage(),
		notice: "Usage reset"
	}),
	setProviderStatus: (providerStatus) => set({ providerStatus }),
	setLiveModels: (provider, models) => set({ liveModels: {
		...get().liveModels,
		[provider]: models
	} })
}), {
	name: "helix-desk-v1",
	version: 1,
	skipHydration: true,
	partialize: (s) => ({
		settings: s.settings,
		history: s.history,
		quality: s.quality,
		usage: s.usage
	}),
	migrate: (persisted, version) => migratePersisted(persisted, version),
	merge: (persisted, current) => {
		const p = persisted ?? {};
		return {
			...current,
			...p,
			settings: {
				...DEFAULT_SETTINGS,
				...p.settings
			},
			usage: {
				...emptyUsage(),
				...p.usage
			}
		};
	}
}));
/**
* v0 saves predate provider support: every model was an xAI model and
* every run was priced. Tag them with the xAI provider.
*/
function migratePersisted(persisted, version) {
	const state = persisted ?? {};
	if (version >= 1) return state;
	const legacyProvider = (p) => isProviderId(p) ? p : "xai";
	return {
		...state,
		settings: {
			...DEFAULT_SETTINGS,
			...state.settings,
			provider: legacyProvider(state.settings?.provider),
			model: state.settings?.model || DEFAULT_SETTINGS.model
		},
		history: (state.history ?? []).map((h) => ({
			...h,
			provider: legacyProvider(h.provider)
		})),
		quality: state.quality ? {
			...state.quality,
			provider: legacyProvider(state.quality.provider)
		} : null,
		usage: emptyUsage()
	};
}
/** Provider identity without vendor branding: a two-letter monogram tile. */
function ProviderMono({ id, large = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": true,
		className: cn("inline-flex shrink-0 items-center justify-center bg-ink/10 font-mono font-semibold uppercase tracking-wide text-ink", large ? "size-11 rounded-sm text-sm" : "size-5 rounded-xs text-[10px]"),
		children: providerMeta(id).monogram
	});
}
function ProviderBadge({ provider, model }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex min-w-0 items-center gap-2 text-xs font-medium text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderMono, { id: provider }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "shrink-0",
				children: providerMeta(provider).name
			}),
			model ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-muted",
				"aria-hidden": true,
				children: "·"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "truncate font-mono font-normal text-muted",
				children: model
			})] }) : null
		]
	});
}
var STATUS_STYLE = {
	ready: {
		dot: "bg-ok",
		text: "text-ok",
		word: "Ready"
	},
	nokey: {
		dot: "bg-warn",
		text: "text-warn",
		word: "No key"
	},
	error: {
		dot: "bg-bad",
		text: "text-bad",
		word: "Error"
	},
	local: {
		dot: "bg-muted",
		text: "text-muted",
		word: "Self-hosted"
	},
	checking: {
		dot: "bg-faint",
		text: "text-faint",
		word: "Checking…"
	}
};
/** Status always pairs a word with the dot. */
function ProviderStatusTag({ kind, word }) {
	const s = STATUS_STYLE[kind];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("inline-flex shrink-0 items-center gap-1.5 text-xs", s.text),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn("size-1.5 rounded-full", s.dot),
			"aria-hidden": true
		}), word ?? s.word]
	});
}
function Tile({ label, value, hint, tone = "ink" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-md bg-ink/5 px-3 py-3 shadow-[var(--shadow-border)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[11px] font-medium tracking-wide text-muted uppercase",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("mt-1 font-mono text-xl tabular leading-tight tracking-tight", tone === "ok" && "text-ok", tone === "warn" && "text-warn", tone === "bad" && "text-bad", tone === "ink" && "text-ink"),
				children: value
			}),
			hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 text-xs text-faint",
				children: hint
			}) : null
		]
	});
}
function Section({ title, action, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-medium text-ink",
				children: title
			}), action]
		}), children]
	});
}
function Bar({ label, value, display, max = 100 }) {
	const pct = Math.min(100, Math.max(0, value / max * 100));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-baseline justify-between gap-3 text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-muted",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-mono tabular text-ink",
				children: display
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-1.5 overflow-hidden rounded-full bg-ink/10",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-full rounded-full bg-accent transition-[width] duration-500 ease-out",
				style: { width: `${pct}%` }
			})
		})]
	});
}
function Note({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs leading-relaxed text-faint",
		children
	});
}
var PRESETS = [
	{
		name: "Latency",
		prompt: "In two short sentences, define time-to-first-token and time-per-output-token for large language models.",
		max: 80
	},
	{
		name: "Throughput",
		prompt: "List twelve concise techniques that improve LLM decode throughput. One line each, no preamble.",
		max: 160
	},
	{
		name: "Cache",
		prompt: "Explain how a transformer KV cache grows with context length, why fragmentation appears in paged attention, and how prefix caching raises hit rate. Three short paragraphs.",
		max: 180
	}
];
function BenchApp() {
	const settings = useDesk((s) => s.settings);
	const liveText = useDesk((s) => s.liveText);
	const liveRunning = useDesk((s) => s.liveRunning);
	const liveError = useDesk((s) => s.liveError);
	const last = useDesk((s) => s.history[0]);
	const [prompt, setPrompt] = (0, import_react.useState)(PRESETS[0].prompt);
	const [maxTokens, setMaxTokens] = (0, import_react.useState)(96);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full flex-col gap-4 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold tracking-tight",
					children: "Bench Lab"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 text-sm text-muted",
					children: "Stream a prompt and measure TTFT, TPOT, and t/s on the server."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderBadge, {
						provider: settings.provider,
						model: settings.model
					})
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: PRESETS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					className: "h-10",
					onClick: () => {
						setPrompt(p.prompt);
						setMaxTokens(p.max);
					},
					children: p.name
				}, p.name))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-medium text-muted",
					children: "Prompt"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: prompt,
					onChange: (e) => setPrompt(e.target.value),
					rows: 5,
					maxLength: 4e3,
					className: "w-full resize-none rounded-md bg-dusk px-3 py-2.5 text-sm leading-relaxed text-ink outline-none ring-1 ring-ink/10 focus:ring-accent/70"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 text-sm text-muted",
					children: ["Max tokens", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 16,
						max: 256,
						value: maxTokens,
						onChange: (e) => setMaxTokens(Number(e.target.value)),
						className: "h-11 w-20 rounded-sm bg-dusk px-2 font-mono text-ink outline-none ring-1 ring-ink/10"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: liveRunning || prompt.trim().length === 0,
					onClick: () => void run(prompt, maxTokens),
					children: liveRunning ? "Streaming…" : "Run bench"
				})]
			}),
			liveError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-bad",
				children: liveError
			}) : null,
			last?.requestedModel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Note, { children: [
				last.requestedModel,
				" declined the last prompt, so the provider answered with ",
				last.model,
				". Its numbers are shown below."
			] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Stream",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
					className: "win-scroll max-h-40 overflow-auto whitespace-pre-wrap rounded-md bg-dusk px-3 py-2.5 font-mono text-xs leading-relaxed text-ink/90",
					children: liveText || (liveRunning ? "Waiting for first token…" : "Output appears here.")
				})
			}),
			last ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 md:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "TTFT",
						value: fmtMs(last.ttftMs)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "TPOT",
						value: fmtMs(last.tpotMs)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Output t/s",
						value: fmtTps(last.outputTps)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Prompt t/s",
						value: fmtTps(last.promptTps),
						hint: "prompt tokens / TTFT"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Tokens",
						value: `${fmtNum(last.promptTokens, 0)} → ${fmtNum(last.completionTokens, 0)}`,
						hint: `cache hit ${fmtPct(last.cacheHitPct)}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Cost",
						value: fmtUsd(last.costUsd),
						hint: last.costUsd == null ? "pricing not set" : void 0
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, { children: "Prompt processing throughput is tokens in the prompt divided by TTFT. On a hosted API that includes queueing, so treat it as a lower bound." })
		]
	});
}
async function run(prompt, maxTokens) {
	const { settings, setLive, pushRun } = useDesk.getState();
	if (useDesk.getState().liveRunning) return;
	setLive({
		running: true,
		text: "",
		error: null
	});
	try {
		const metrics = await runBench({
			prompt,
			provider: settings.provider,
			model: settings.model,
			price: resolvePrice(settings, settings.prices),
			maxTokens,
			live: { onToken: (piece) => setLive({ text: useDesk.getState().liveText + piece }) }
		});
		setLive({
			running: false,
			text: metrics.outputText
		});
		pushRun(metrics);
	} catch (err) {
		setLive({
			running: false,
			error: err instanceof Error ? err.message : "Bench failed"
		});
	}
}
function HelixMark({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 24 24",
		className,
		fill: "none",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "2.5",
				y: "2.5",
				width: "19",
				height: "19",
				rx: "4",
				stroke: "currentColor",
				strokeWidth: "1.5",
				opacity: "0.9"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M6 15.5c2.2-4.8 4.4-4.8 6.6 0s4.4 4.8 6.4 0",
				stroke: "currentColor",
				strokeWidth: "1.6",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M6 10.5c2.2-4.2 4.4-4.2 6.6 0s4.4 4.2 6.4 0",
				stroke: "currentColor",
				strokeWidth: "1.6",
				strokeLinecap: "round",
				opacity: "0.45"
			})
		]
	});
}
var TIP$2 = {
	background: "var(--color-mica)",
	border: "1px solid rgb(255 255 255 / 0.1)",
	borderRadius: 8,
	fontSize: 12
};
var LAUNCHERS = [
	{
		id: "telemetry",
		label: "Telemetry",
		icon: Activity
	},
	{
		id: "bench",
		label: "Bench Lab",
		icon: Gauge
	},
	{
		id: "eval",
		label: "Eval Suite",
		icon: FlaskConical
	},
	{
		id: "hardware",
		label: "Hardware",
		icon: Cpu
	},
	{
		id: "cost",
		label: "Cost Ledger",
		icon: Leaf
	},
	{
		id: "settings",
		label: "Settings",
		icon: Settings2
	}
];
function DashboardApp() {
	const history = useDesk((s) => s.history);
	const quality = useDesk((s) => s.quality);
	const settings = useDesk((s) => s.settings);
	const host = useDesk((s) => s.host);
	const liveRunning = useDesk((s) => s.liveRunning);
	const openApp = useDesk((s) => s.openApp);
	const last = history[0];
	const runs = history.length;
	const avgTps = runs ? history.reduce((a, r) => a + r.outputTps, 0) / runs : null;
	const avgTtft = runs ? history.reduce((a, r) => a + r.ttftMs, 0) / runs : null;
	const totalCost = history.reduce((a, r) => a + (r.costUsd ?? 0), 0);
	const totalOut = history.reduce((a, r) => a + r.completionTokens, 0);
	const chart = [...history].reverse().map((r, i) => ({
		i: i + 1,
		tps: r.outputTps,
		ttft: r.ttftMs,
		cost: r.costUsd
	}));
	const now = /* @__PURE__ */ new Date();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative space-y-5 overflow-hidden p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aurora-orb -top-24 -right-16 h-64 w-64 bg-helix" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aurora-orb top-1/2 -left-24 h-72 w-72 bg-helix-2" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "aurora-card aurora-glow relative flex flex-wrap items-center justify-between gap-4 rounded-lg px-4 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "aurora-text",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelixMark, { className: "h-11 w-11" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "aurora-text text-2xl font-bold tracking-tight",
						children: "Helix"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 text-sm text-muted",
						children: ["LLM observability · ", settings.model]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-right",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-mono text-xl tabular leading-tight tracking-tight",
						children: now.toLocaleDateString(void 0, {
							month: "short",
							day: "numeric"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-faint",
						children: liveRunning ? "Probe running…" : runs ? `${runs} probe${runs === 1 ? "" : "s"} recorded` : "No probes yet"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aurora-divider" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Avg speed",
						value: fmtTps(avgTps),
						hint: last ? `Last ${fmtTps(last.outputTps)}` : "Across all runs",
						tone: avgTps != null && avgTps > 40 ? "ok" : "ink"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Avg TTFT",
						value: fmtMs(avgTtft),
						hint: last ? `Last ${fmtMs(last.ttftMs)}` : "Request → first token",
						tone: avgTtft != null && avgTtft < 800 ? "ok" : "ink"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Tokens out",
						value: fmtNum(totalOut, 0),
						hint: `${runs} run${runs === 1 ? "" : "s"}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Total cost",
						value: fmtUsd(runs ? totalCost : null),
						hint: last ? `Last ${fmtUsd(last.costUsd)}` : "Per-run pricing",
						tone: totalCost > 1 ? "warn" : "ink"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Throughput across runs",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-36 rounded-md bg-ink/5 p-2",
					children: chart.length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-full items-center justify-center px-4 text-center text-sm text-faint",
						children: "Run a probe from Telemetry or Bench Lab to plot speed over time."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
							data: chart,
							margin: {
								top: 8,
								right: 8,
								left: 0,
								bottom: 0
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
									id: "dashTps",
									x1: "0",
									y1: "0",
									x2: "0",
									y2: "1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "0%",
										stopColor: "var(--color-helix)",
										stopOpacity: .35
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "100%",
										stopColor: "var(--color-helix-2)",
										stopOpacity: .02
									})]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									dataKey: "i",
									hide: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, { hide: true }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
									contentStyle: TIP$2,
									labelFormatter: (v) => `Run ${String(v)}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
									type: "monotone",
									dataKey: "tps",
									stroke: "var(--color-helix)",
									fill: "url(#dashTps)",
									name: "t/s"
								})
							]
						})
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 md:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					title: "Quality snapshot",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "MMLU",
								value: quality?.mmlu != null ? fmtPct(quality.mmlu * 100) : "—",
								hint: "General knowledge"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "GSM8K",
								value: quality?.gsm8k != null ? fmtPct(quality.gsm8k * 100) : "—",
								hint: "Grade-school math"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "HumanEval",
								value: quality?.humanEval != null ? fmtPct(quality.humanEval * 100) : "—",
								hint: "Coding tests"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "RAG faith",
								value: quality?.rag ? fmtPct(quality.rag.faithfulness * 100) : "—",
								hint: "Grounded answers"
							})
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: "This machine",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "GPU",
								value: host?.gpuName ?? "Detecting…",
								hint: "WebGPU adapter"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "Cores",
								value: host?.cores != null ? String(host.cores) : "—",
								hint: "Logical processors"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "JS heap",
								value: host?.heapUsed != null ? fmtBytes(host.heapUsed) : "—",
								hint: "Renderer memory"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "Device mem",
								value: host?.deviceMemoryGb != null ? `${host.deviceMemoryGb} GB` : "—",
								hint: "navigator.memory"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 text-xs text-faint",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemoryStick, { className: "h-3.5 w-3.5" }), "Sampled every 2 s from browser APIs — estimates only."]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Jump into an app",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 gap-2 sm:grid-cols-6",
					children: LAUNCHERS.map(({ id, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => openApp(id),
						className: "aurora-card group flex flex-col items-center gap-2 rounded-md px-2 py-3 text-xs text-muted transition-colors hover:text-ink",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5 text-helix transition-transform group-hover:scale-110" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: label
						})]
					}, id))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Note, { children: [
				"Helix measures speed, hardware demand, quality, and cost for ",
				settings.model,
				" — all figures are live estimates from probes and browser telemetry."
			] })
		]
	});
}
function kvBytesPerToken(arch = SERVING_ARCH) {
	return 2 * arch.nLayers * arch.nKvHeads * arch.headDim * arch.bytes;
}
function kvCacheBytes(seqLen, batch = 1, arch = SERVING_ARCH) {
	return kvBytesPerToken(arch) * seqLen * batch;
}
function activationBytes(seqLen, batch = 1, arch = SERVING_ARCH) {
	return 2 * arch.hiddenSize * seqLen * batch * arch.bytes;
}
function peakVramBytes(seqLen, batch = 1, arch = SERVING_ARCH) {
	return arch.weightGB * 1024 ** 3 + kvCacheBytes(seqLen, batch, arch) + activationBytes(seqLen, batch, arch);
}
var PAGE = 2097152;
function kvFragmentation(seqLen, batch = 1) {
	const used = kvCacheBytes(seqLen, batch);
	const pages = Math.ceil(used / PAGE);
	const allocated = pages * PAGE;
	const waste = allocated - used;
	return {
		used,
		allocated,
		waste,
		wastePct: allocated === 0 ? 0 : waste / allocated * 100,
		pages
	};
}
function smEfficiency(tokensPerSec, seqLen, gpuId) {
	const gpu = gpuMeta(gpuId);
	const required = tokensPerSec * (kvCacheBytes(seqLen, 1) + SERVING_ARCH.hiddenSize * SERVING_ARCH.bytes);
	const bandwidth = gpu.bandwidthTBps * 0xe8d4a51000;
	const memBound = bandwidth === 0 ? 0 : required / bandwidth * 100;
	const decodeUtil = Math.min(96, Math.max(8, memBound * 14));
	return {
		smPct: decodeUtil,
		memBoundPct: Math.min(100, memBound * 100),
		note: decodeUtil < 45 ? "Low SM activity — decode is waiting on memory bandwidth or host transfer." : "Cores are busy; remaining slack is typical of memory-bound decode."
	};
}
function energyKwh(durationMs, gpuId, utilPct) {
	return gpuMeta(gpuId).tdpW * (utilPct / 100) * (durationMs / 1e3) / 3600 / 1e3;
}
function carbonG(kwh, gPerKwh) {
	return kwh * gPerKwh;
}
function CostApp() {
	const history = useDesk((s) => s.history);
	const settings = useDesk((s) => s.settings);
	const last = history[0];
	const gpu = gpuMeta(settings.gpu);
	const label = modelLabel(settings);
	const price = resolvePrice(settings, settings.prices);
	const spend = history.reduce((a, r) => a + (r.costUsd ?? 0), 0);
	const unpriced = history.filter((r) => r.costUsd == null).length;
	const tokens = history.reduce((a, r) => a + r.promptTokens + r.completionTokens, 0);
	const sm = last ? smEfficiency(last.outputTps, last.promptTokens + last.completionTokens, settings.gpu) : null;
	const kwh = last ? energyKwh(last.totalMs, settings.gpu, sm?.smPct ?? 40) : 0;
	const gCo2 = carbonG(kwh, settings.carbonGPerKwh);
	const tokLast = last ? last.completionTokens + last.promptTokens : 0;
	const per1k = last?.costUsd != null && tokLast ? last.costUsd / (tokLast / 1e3) : null;
	const watts = gpu.tdpW * ((sm?.smPct ?? 40) / 100);
	const energyPer1kTok = last && tokLast ? kwh / tokLast * 1e3 : 0;
	const chart = [...history].reverse().map((r, i) => ({
		i: i + 1,
		usd: r.costUsd ?? 0,
		cum: 0
	}));
	let acc = 0;
	for (const row of chart) {
		acc += row.usd;
		row.cum = acc;
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold tracking-tight",
				children: "Cost Ledger"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-0.5 text-sm text-muted",
				children: [
					"API invoice plus an energy model for a ",
					gpu.name,
					", priced at ",
					label,
					" rates."
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Last request",
						value: fmtUsd(last?.costUsd)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Session",
						value: fmtUsd(spend),
						hint: unpriced ? `${history.length} runs · ${unpriced} unpriced` : `${history.length} runs`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "$ / 1K tok",
						value: fmtUsd(per1k)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Rate / 1M",
						value: price ? `$${price.inputPerM} / $${price.outputPerM}` : "—",
						hint: price ? `cache $${price.cachedPerM ?? price.inputPerM}` : "pricing not set"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Draw",
						value: `${Math.round(watts)} W`,
						hint: `${gpu.tdpW} W TDP × util`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Energy / 1K",
						value: energyPer1kTok < 1e-6 ? "—" : `${energyPer1kTok.toExponential(2)} kWh`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Last kWh",
						value: kwh ? kwh.toExponential(2) : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Carbon",
						value: !gCo2 ? "—" : `${gCo2 < .01 ? gCo2.toExponential(2) : gCo2.toFixed(3)} g`,
						hint: `${settings.carbonGPerKwh} g/kWh grid`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Spend over runs",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-40 rounded-md bg-ink/5 p-2",
					children: chart.length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-full items-center justify-center text-sm text-faint",
						children: "Two or more benches plot cumulative spend."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
							data: chart,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									stroke: "var(--color-chart-grid)",
									vertical: false
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									dataKey: "i",
									hide: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
									contentStyle: {
										background: "var(--color-mica)",
										border: "1px solid var(--color-hairline)",
										borderRadius: 8,
										fontSize: 12
									},
									formatter: (v) => fmtUsd(Number(v))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
									type: "monotone",
									dataKey: "cum",
									stroke: "var(--color-accent)",
									fill: "var(--color-accent)",
									fillOpacity: .12,
									name: "Cumulative"
								})
							]
						})
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Note, { children: [
				"Financial cost uses the provider's billed amount when present, otherwise ",
				label,
				" rates from Settings; runs without a price count as \"—\". Energy assumes one ",
				gpu.name,
				" at estimated SM util, electricity ",
				fmtUsd(settings.kwhUsd),
				"/kWh. Self-hosting amortization is not included. Session total: ",
				fmtNum(tokens, 0),
				" tokens."
			] })
		]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var runEvalSuite = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("a88cc7d4b39ffdfbb64eecc6eaed2f41226f281c8d1accde7a01385783b63d7a"));
var SUITES = [
	{
		id: "mmlu",
		title: "MMLU slice",
		blurb: "Six multiple-choice items across science, CS, and humanities."
	},
	{
		id: "gsm8k",
		title: "GSM8K slice",
		blurb: "Five grade-school word problems, numeric answers."
	},
	{
		id: "humaneval",
		title: "HumanEval slice",
		blurb: "Three tiny JavaScript functions, executed against tests."
	},
	{
		id: "rag",
		title: "RAG trio",
		blurb: "Context precision, faithfulness, and answer relevance on a fixed corpus."
	}
];
function EvalApp() {
	const quality = useDesk((s) => s.quality);
	const settings = useDesk((s) => s.settings);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [log, setLog] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)(null);
	async function run(suite) {
		if (busy) return;
		setBusy(suite);
		setError(null);
		try {
			const result = await runEvalSuite({ data: {
				suite,
				provider: settings.provider,
				model: settings.model,
				price: resolvePrice(settings, settings.prices)
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			useDesk.getState().recordUsage(result.provider, {
				inputTokens: result.tokens.input,
				outputTokens: result.tokens.output,
				costUsd: result.costUsd
			});
			applyQuality(result);
			setLog((l) => [
				`${result.suite}: ${result.passed}/${result.total} · ${fmtPct(result.score * 100)} · ${fmtUsd(result.costUsd)}`,
				...result.notes.slice(0, 6),
				...l
			].slice(0, 24));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Eval failed");
		} finally {
			setBusy(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold tracking-tight",
					children: "Eval Suite"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 text-sm text-muted",
					children: "Compact, user-started slices — not the full public leaderboards. Each click is one API round."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderBadge, {
						provider: settings.provider,
						model: settings.model
					})
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "MMLU",
						value: quality?.mmlu != null ? fmtPct(quality.mmlu * 100) : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "GSM8K",
						value: quality?.gsm8k != null ? fmtPct(quality.gsm8k * 100) : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "HumanEval",
						value: quality?.humanEval != null ? fmtPct(quality.humanEval * 100) : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Entropy",
						value: quality?.perplexityProxy != null ? quality.perplexityProxy.toFixed(2) : "—",
						hint: "bits/char (PPL proxy)"
					})
				]
			}),
			quality?.rag ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Ctx precision",
						value: fmtPct(quality.rag.contextPrecision * 100)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Faithfulness",
						value: fmtPct(quality.rag.faithfulness * 100)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Relevance",
						value: fmtPct(quality.rag.answerRelevance * 100)
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Run a slice",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-2",
					children: SUITES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 rounded-md bg-ink/5 px-3 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium",
							children: s.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-faint",
							children: s.blurb
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							className: "h-10 shrink-0",
							disabled: Boolean(busy),
							onClick: () => void run(s.id),
							children: busy === s.id ? "Running…" : "Run"
						})]
					}, s.id))
				})
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-bad",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Notes",
				children: log.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, { children: "True perplexity needs token log-probs, which this API does not return. Bits-per-character of the model’s own output is shown as a stand-in, next to task accuracy." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "win-scroll max-h-36 space-y-1 overflow-auto font-mono text-xs text-muted",
					children: log.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, `${i}-${line}`))
				})
			})
		]
	});
}
function applyQuality(result) {
	const stored = useDesk.getState().quality;
	const prev = stored && stored.provider === result.provider && stored.model === result.model ? stored : null;
	const next = {
		at: Date.now(),
		provider: result.provider,
		model: result.model,
		mmlu: prev?.mmlu ?? null,
		gsm8k: prev?.gsm8k ?? null,
		humanEval: prev?.humanEval ?? null,
		perplexityProxy: result.entropyBpc ?? prev?.perplexityProxy ?? null,
		rag: prev?.rag ?? null,
		details: {
			suite: result.suite,
			passed: result.passed,
			total: result.total,
			notes: result.notes
		}
	};
	if (result.suite === "mmlu") next.mmlu = result.score;
	if (result.suite === "gsm8k") next.gsm8k = result.score;
	if (result.suite === "humaneval") next.humanEval = result.score;
	if (result.suite === "rag" && result.extra) next.rag = {
		contextPrecision: result.extra.contextPrecision,
		faithfulness: result.extra.faithfulness,
		answerRelevance: result.extra.answerRelevance
	};
	useDesk.getState().setQuality(next);
}
var TICK = {
	fill: "var(--color-muted)",
	fontSize: 11
};
var TIP$1 = {
	background: "var(--color-mica)",
	border: "1px solid var(--color-hairline)",
	borderRadius: 8,
	fontSize: 12
};
function HardwareApp() {
	const settings = useDesk((s) => s.settings);
	const last = useDesk((s) => s.history[0]);
	const host = useDesk((s) => s.host);
	const [ctxK, setCtxK] = (0, import_react.useState)(8);
	const gpu = gpuMeta(settings.gpu);
	const seq = ctxK * 1024;
	const kv = kvCacheBytes(seq);
	const peak = peakVramBytes(seq);
	const frag = kvFragmentation(seq);
	const sm = last ? smEfficiency(last.outputTps, last.promptTokens + last.completionTokens, settings.gpu) : null;
	const series = (0, import_react.useMemo)(() => [
		1,
		2,
		4,
		8,
		16,
		32,
		64,
		128
	].map((k) => ({
		k,
		kvGB: kvCacheBytes(k * 1024) / 1024 ** 3,
		peakGB: peakVramBytes(k * 1024) / 1024 ** 3
	})), []);
	const heapPct = host?.heapUsed && host.heapLimit ? host.heapUsed / host.heapLimit * 100 : 0;
	const pages = Math.min(48, Math.max(8, frag.pages));
	const wastePages = Math.max(0, Math.round(frag.wastePct / 100 * 12));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold tracking-tight",
				children: "Hardware"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-0.5 text-sm text-muted",
				children: [
					"KV, VRAM, and SM estimates for a ",
					gpu.name,
					" serving ",
					SERVING_ARCH.label.toLowerCase(),
					"."
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between text-xs text-muted",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Context length" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono tabular text-ink",
						children: [fmtNum(seq, 0), " tok"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "range",
					min: 1,
					max: 128,
					value: ctxK,
					onChange: (e) => setCtxK(Number(e.target.value)),
					className: "w-full accent-accent"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "KV cache",
						value: fmtBytes(kv),
						hint: `${fmtBytes(kvBytesPerToken())}/tok`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Peak VRAM",
						value: fmtBytes(peak),
						hint: `budget ${gpu.vramGB} GB`,
						tone: peak / 1024 ** 3 > gpu.vramGB ? "bad" : "ink"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Frag waste",
						value: fmtPct(frag.wastePct),
						hint: `${fmtBytes(frag.waste)} in 2 MB pages`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Weights",
						value: `${SERVING_ARCH.weightGB} GB`,
						hint: "Estimated resident experts"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "KV vs context",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-44 rounded-md bg-ink/5 p-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
							data: series,
							margin: {
								top: 8,
								right: 8,
								left: 0,
								bottom: 0
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									stroke: "var(--color-chart-grid)",
									vertical: false
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									dataKey: "k",
									tick: TICK,
									unit: "k"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
									tick: TICK,
									unit: " GB",
									width: 48
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: TIP$1 }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReferenceLine, {
									y: gpu.vramGB,
									stroke: "var(--color-bad)",
									strokeDasharray: "4 4"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
									type: "monotone",
									dataKey: "kvGB",
									stroke: "var(--color-accent)",
									dot: false,
									name: "KV GB"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
									type: "monotone",
									dataKey: "peakGB",
									stroke: "var(--color-warn)",
									dot: false,
									name: "Peak GB"
								})
							]
						})
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
				title: "Paged KV map",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1",
					children: Array.from({ length: pages }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-3 w-3 rounded-[2px] ${i >= pages - wastePages ? "bg-warn/70" : "bg-accent/80"}` }, i))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, { children: "Steel cells are occupied KV pages. Amber is alignment waste from 2 MB paging." })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 md:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: "CUDA / SM (estimate)",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							label: "SM activity",
							value: sm?.smPct ?? 0,
							display: fmtPct(sm?.smPct)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							label: "Memory-bound",
							value: sm?.memBoundPct ?? 0,
							display: fmtPct(sm?.memBoundPct)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, { children: sm?.note ?? "Run a bench to estimate SM efficiency from measured t/s and GPU bandwidth." })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: "This workstation",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							label: "JS heap",
							value: heapPct,
							display: host?.heapUsed ? `${fmtBytes(host.heapUsed)} / ${fmtBytes(host.heapLimit)}` : "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							label: "CPU cores",
							value: host?.cores ?? 0,
							max: Math.max(16, host?.cores ?? 16),
							display: host?.cores ? String(host.cores) : "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, { children: host?.gpuName ? `Client GPU: ${host.gpuName}. Host RAM ${host.deviceMemoryGb ? `${host.deviceMemoryGb} GB` : "unknown"}.` : "Client GPU name is hidden unless WebGPU is available. Heap is the tokenizer / UI process, not model weights." })
					]
				})]
			})
		]
	});
}
var RUNTIMES = /* @__PURE__ */ JSON.parse("[{\"id\":\"llama-cpp\",\"name\":\"llama.cpp\",\"group\":\"local\",\"role\":\"engine\",\"formats\":\"GGUF (including quantized GGUF); separate multimodal projector where required\",\"modelExamples\":\"Llama, Qwen, Gemma, Mistral, Phi, DeepSeek variants\",\"purpose\":\"Local text and supported vision/audio model inference; CLI and HTTP server.\",\"requirements\":\"Windows CUDA; per-GPU offload possible\",\"documentation\":\"https://github.com/ggml-org/llama.cpp\",\"route\":\"native-api\",\"install\":\"bundled-windows\",\"support\":\"catalogued\"},{\"id\":\"ollama\",\"name\":\"Ollama\",\"group\":\"local\",\"role\":\"app + server\",\"formats\":\"Ollama package/Modelfile; imports compatible GGUF and selected Safetensors model families\",\"modelExamples\":\"Llama, Qwen, Gemma, Mistral, DeepSeek, Phi\",\"purpose\":\"Local text, embeddings and supported multimodal chat; model management and API.\",\"requirements\":\"Windows desktop; import is model dependent\",\"documentation\":\"https://docs.ollama.com/import\",\"route\":\"native-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"lm-studio\",\"name\":\"LM Studio\",\"group\":\"local\",\"role\":\"desktop + server\",\"formats\":\"GGUF (llama.cpp); MLX model directories on Apple Silicon\",\"modelExamples\":\"Qwen, Gemma, Mistral, Llama and supported VLMs\",\"purpose\":\"Local chat, embeddings, model management and HTTP API.\",\"requirements\":\"Windows: GGUF/CUDA; MLX is Apple only\",\"documentation\":\"https://lmstudio.ai/docs/app\",\"route\":\"native-api\",\"install\":\"official-separate-installer\",\"support\":\"catalogued\"},{\"id\":\"radium\",\"name\":\"Radium\",\"group\":\"local\",\"role\":\"desktop + server\",\"formats\":\"GGUF through bundled/managed llama.cpp runtime\",\"modelExamples\":\"Compatible Llama, Qwen, Gemma and other llama.cpp families\",\"purpose\":\"Local inference application; request inspector and model-targeted metrics.\",\"requirements\":\"Windows integration target for Helix\",\"documentation\":\"https://github.com/walladanger/Radium\",\"route\":\"native-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"jan\",\"name\":\"Jan\",\"group\":\"local\",\"role\":\"desktop + server\",\"formats\":\"GGUF via llama.cpp; MLX-Swift model packages on Apple Silicon\",\"modelExamples\":\"Compatible Qwen, Llama, Gemma and Mistral families\",\"purpose\":\"Offline chat and local OpenAI-compatible API; can also connect remote servers.\",\"requirements\":\"Windows: GGUF path; MLX is Apple only\",\"documentation\":\"https://www.jan.ai/docs/desktop/manage-models\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"gpt4all\",\"name\":\"GPT4All\",\"group\":\"local\",\"role\":\"desktop + SDK\",\"formats\":\"GGUF model files supported by its backend\",\"modelExamples\":\"Curated Llama, Mistral, Phi and other compatible LLMs\",\"purpose\":\"Offline local chat and local document retrieval.\",\"requirements\":\"Windows desktop; check supported model list\",\"documentation\":\"https://docs.gpt4all.io/\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"koboldcpp\",\"name\":\"KoboldCpp\",\"group\":\"local\",\"role\":\"engine + UI\",\"formats\":\"GGUF; legacy GGML .bin compatibility for older models\",\"modelExamples\":\"Compatible Llama, Mistral and Qwen variants\",\"purpose\":\"One-file local chat server; popular for creative writing.\",\"requirements\":\"Windows CUDA builds available\",\"documentation\":\"https://github.com/LostRuins/koboldcpp\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"localai\",\"name\":\"LocalAI\",\"group\":\"local\",\"role\":\"multi-backend server\",\"formats\":\"Backend-dependent: GGUF, HF/Safetensors, MLX, ONNX and diffusion checkpoints\",\"modelExamples\":\"Text LLMs, embeddings, Whisper and diffusion models by backend\",\"purpose\":\"OpenAI-compatible API spanning many engines; also image/audio workflows.\",\"requirements\":\"Select backend and inspect its formats\",\"documentation\":\"https://github.com/mudler/LocalAI\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"mistral-rs\",\"name\":\"mistral.rs\",\"group\":\"local\",\"role\":\"engine + server\",\"formats\":\"HF Safetensors; GGUF on supported paths; quantized formats depend on loader\",\"modelExamples\":\"Mistral, Llama, Qwen and supported VLM families\",\"purpose\":\"Rust local inference and API server; text and supported multimodal.\",\"requirements\":\"CUDA setup/model matrix must be checked\",\"documentation\":\"https://docs.mistralrs.dev/reference/gguf-support/\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"mlc-llm\",\"name\":\"MLC LLM\",\"group\":\"local\",\"role\":\"compiler + engine\",\"formats\":\"HF PyTorch/Safetensors input -> converted MLC weights + compiled model library\",\"modelExamples\":\"Supported Llama, Qwen and other compiled architectures\",\"purpose\":\"Cross-platform local serving and device-specific compiled deployment.\",\"requirements\":\"Conversion/compilation required; not raw GGUF\",\"documentation\":\"https://llm.mlc.ai/docs/compilation/compile_models.html\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"mlx-lm\",\"name\":\"MLX LM\",\"group\":\"local\",\"role\":\"engine library\",\"formats\":\"MLX model directories with Safetensors weights; converts compatible HF models\",\"modelExamples\":\"Supported Qwen, Llama, Gemma and Mistral variants\",\"purpose\":\"Apple Silicon LLM inference and fine-tuning.\",\"requirements\":\"Apple-only; not for RTX 3090\",\"documentation\":\"https://github.com/ml-explore/mlx-lm\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"exllamav2\",\"name\":\"ExLlamaV2\",\"group\":\"local\",\"role\":\"engine library\",\"formats\":\"EXL2 and compatible GPTQ 4-bit checkpoints\",\"modelExamples\":\"Supported Llama, Qwen, Mistral and other decoder LLMs\",\"purpose\":\"Fast, quantized CUDA text inference on consumer GPUs.\",\"requirements\":\"NVIDIA GPUs; format and architecture dependent\",\"documentation\":\"https://github.com/turboderp/exllamav2\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"exllamav3\",\"name\":\"ExLlamaV3\",\"group\":\"local\",\"role\":\"engine library\",\"formats\":\"EXL3 quantized model packages (and supported loader paths)\",\"modelExamples\":\"Supported quantized decoder LLM architectures\",\"purpose\":\"Consumer-GPU LLM inference focused on EXL3 quantization.\",\"requirements\":\"Check exact version/model conversion\",\"documentation\":\"https://github.com/turboderp-org/exllamav3\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"tabbyapi\",\"name\":\"TabbyAPI\",\"group\":\"local\",\"role\":\"API wrapper\",\"formats\":\"EXL2/GPTQ with ExLlamaV2; EXL3 where V3 backend is configured\",\"modelExamples\":\"Models compatible with selected ExLlama backend\",\"purpose\":\"OpenAI-compatible serving around the ExLlama family.\",\"requirements\":\"It wraps an engine; verify configured backend\",\"documentation\":\"https://github.com/theroyallab/tabbyAPI\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"llama-cpp-python\",\"name\":\"llama-cpp-python\",\"group\":\"local\",\"role\":\"binding + server\",\"formats\":\"GGUF models accepted by its linked llama.cpp build\",\"modelExamples\":\"Supported llama.cpp text and VLM families\",\"purpose\":\"Python bindings and local OpenAI-compatible server.\",\"requirements\":\"CUDA only if installed/built with GPU support\",\"documentation\":\"https://github.com/abetlen/llama-cpp-python\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"vllm\",\"name\":\"vLLM\",\"group\":\"serving\",\"role\":\"serving engine\",\"formats\":\"HF Safetensors/PyTorch; supported GPTQ, AWQ, FP8, GGUF paths\",\"modelExamples\":\"Supported Qwen, Llama, DeepSeek, Gemma, Mistral and VLMs\",\"purpose\":\"High-throughput serving, batching and KV-cache management; text and supported multimodal.\",\"requirements\":\"Linux/WSL on Windows; GGUF support varies\",\"documentation\":\"https://docs.vllm.ai/en/stable/features/quantization/\",\"route\":\"native-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"sglang\",\"name\":\"SGLang\",\"group\":\"serving\",\"role\":\"serving engine\",\"formats\":\"HF Safetensors; supported AWQ/GPTQ/FP8 and other quantization loaders\",\"modelExamples\":\"Supported Qwen, Llama, DeepSeek, GLM; Wan/Qwen-Image in diffusion path\",\"purpose\":\"Fast LLM/VLM serving; separate diffusion path handles supported image/video.\",\"requirements\":\"Check hardware and diffusion backend separately\",\"documentation\":\"https://github.com/sgl-project/sglang\",\"route\":\"native-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"hf-text-generation-inference\",\"name\":\"HF Text Generation Inference\",\"group\":\"serving\",\"role\":\"serving engine\",\"formats\":\"HF Safetensors; supported GPTQ, AWQ, EXL2 and FP8 quantized paths\",\"modelExamples\":\"Compatible HF text-generation architectures\",\"purpose\":\"Multi-GPU LLM serving and streaming; not general video generation.\",\"requirements\":\"Server deployment; model-dependent quantization\",\"documentation\":\"https://huggingface.co/docs/text-generation-inference/basic_tutorials/preparing_model\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"tensorrt-llm\",\"name\":\"TensorRT-LLM\",\"group\":\"serving\",\"role\":\"compiler + engine\",\"formats\":\"Supported HF checkpoints -> TensorRT-LLM checkpoint and/or compiled engines\",\"modelExamples\":\"Supported Llama, Qwen, DeepSeek and other architectures\",\"purpose\":\"Optimized NVIDIA LLM/VLM inference and multi-GPU serving.\",\"requirements\":\"Linux-first workflow; engine must fit target GPU\",\"documentation\":\"https://docs.nvidia.com/tensorrt-llm/\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"nvidia-triton\",\"name\":\"NVIDIA Triton\",\"group\":\"serving\",\"role\":\"multi-backend server\",\"formats\":\"TensorRT .plan, ONNX, TorchScript/PyTorch, OpenVINO IR or Python backend\",\"modelExamples\":\"Any model supported by installed backend\",\"purpose\":\"Serves text, image, audio, or video models through their backends.\",\"requirements\":\"Host layer; no universal direct model loader\",\"documentation\":\"https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/backend/README.html\",\"route\":\"native-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"nvidia-nim\",\"name\":\"NVIDIA NIM\",\"group\":\"serving\",\"role\":\"packaged serving\",\"formats\":\"Supported HF Safetensors, GGUF or TensorRT-LLM profiles depending on image\",\"modelExamples\":\"Validated LLM/VLM and other NIM-specific model offerings\",\"purpose\":\"Packaged inference microservices; formats and GPU profiles are product-specific.\",\"requirements\":\"RTX 3090 support must be checked per profile\",\"documentation\":\"https://docs.nvidia.com/nim/large-language-models/latest/supported-architectures.html\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"nvidia-dynamo\",\"name\":\"NVIDIA Dynamo\",\"group\":\"serving\",\"role\":\"serving orchestration\",\"formats\":\"Inherits weights from vLLM, SGLang or TensorRT-LLM backend\",\"modelExamples\":\"Models supported by selected backend\",\"purpose\":\"Routes, scales and coordinates distributed inference; does not itself load weights.\",\"requirements\":\"Overkill for single-PC baseline\",\"documentation\":\"https://docs.nvidia.com/dynamo/\",\"route\":\"orchestrator\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"lmdeploy\",\"name\":\"LMDeploy\",\"group\":\"serving\",\"role\":\"serving engine\",\"formats\":\"HF checkpoints/Safetensors; supported AWQ quantized models\",\"modelExamples\":\"Supported InternLM, Qwen, Llama and VLM families\",\"purpose\":\"TurboMind and PyTorch engines for batched LLM/VLM serving.\",\"requirements\":\"Read engine-specific support table\",\"documentation\":\"https://lmdeploy.readthedocs.io/en/latest/supported_models/supported_models.html\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"xinference\",\"name\":\"Xinference\",\"group\":\"serving\",\"role\":\"multi-engine server\",\"formats\":\"Backend-dependent: GGUF, HF/Safetensors and supported embedding formats\",\"modelExamples\":\"LLMs, embedding/reranking, speech and image models by engine\",\"purpose\":\"Unified model registry and distributed serving across runtimes.\",\"requirements\":\"Wrapper; inspect underlying engine for formats\",\"documentation\":\"https://inference.readthedocs.io/en/latest/\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"ray-serve-llm\",\"name\":\"Ray Serve LLM\",\"group\":\"serving\",\"role\":\"serving orchestration\",\"formats\":\"Inherits vLLM/SGLang model formats from configured engine\",\"modelExamples\":\"Text and multimodal models accepted by backend\",\"purpose\":\"Distributed deployment, routing and scaling over inference engines.\",\"requirements\":\"Linux/WSL backend constraints still apply\",\"documentation\":\"https://docs.ray.io/en/latest/serve/llm/index.html\",\"route\":\"orchestrator\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"bentoml\",\"name\":\"BentoML\",\"group\":\"serving\",\"role\":\"serving framework\",\"formats\":\"Inherits PyTorch, vLLM, Transformers, ONNX or other service backend\",\"modelExamples\":\"Any model supported by service code and backend\",\"purpose\":\"Packages model services and APIs; not a checkpoint loader itself.\",\"requirements\":\"Choose a concrete engine for Helix monitoring\",\"documentation\":\"https://docs.bentoml.org/en/latest/examples/vllm.html\",\"route\":\"orchestrator\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"deepspeed-mii\",\"name\":\"DeepSpeed-MII\",\"group\":\"serving\",\"role\":\"LLM server\",\"formats\":\"Supported Hugging Face checkpoints / PyTorch weights\",\"modelExamples\":\"Selected HF decoder LLM architectures\",\"purpose\":\"DeepSpeed inference optimizations and deployments.\",\"requirements\":\"Supported architecture/GPU must be checked\",\"documentation\":\"https://github.com/deepspeedai/DeepSpeed-MII\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"lightllm\",\"name\":\"LightLLM\",\"group\":\"serving\",\"role\":\"LLM server\",\"formats\":\"Supported HF checkpoints/Safetensors and selected quantized models\",\"modelExamples\":\"Selected Llama, Qwen and other decoder architectures\",\"purpose\":\"High-throughput LLM serving with GPU scheduling.\",\"requirements\":\"Check current model matrix before import\",\"documentation\":\"https://github.com/ModelTC/lightllm\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"aphrodite-engine\",\"name\":\"Aphrodite Engine\",\"group\":\"serving\",\"role\":\"LLM server\",\"formats\":\"HF Safetensors plus supported GGUF, EXL3, GPTQ, AWQ and more\",\"modelExamples\":\"Supported conversational/roleplay and general LLMs\",\"purpose\":\"Paged-attention serving with broad quantization plugins.\",\"requirements\":\"Loader, GPU and version determine support\",\"documentation\":\"https://github.com/aphrodite-engine/aphrodite-engine\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"openvino-model-server\",\"name\":\"OpenVINO Model Server\",\"group\":\"serving\",\"role\":\"server\",\"formats\":\"OpenVINO IR .xml/.bin; ONNX; selected GGUF and other backends\",\"modelExamples\":\"Supported text, vision and embedding models\",\"purpose\":\"Production inference server with Intel-focused optimizations.\",\"requirements\":\"GGUF path is model-specific\",\"documentation\":\"https://docs.openvino.ai/2026/model-server/ovms_what_is_openvino_model_server.html\",\"route\":\"native-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"pytorch\",\"name\":\"PyTorch\",\"group\":\"library\",\"role\":\"tensor framework\",\"formats\":\"PyTorch state dict .pt/.pth/.bin; Safetensors via loader\",\"modelExamples\":\"Model-code dependent: text, image, video, audio, math\",\"purpose\":\"General-purpose GPU/CPU computation and neural network inference.\",\"requirements\":\"CUDA works with RTX 3090; no universal model loader\",\"documentation\":\"https://pytorch.org/docs/stable/index.html\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"hf-transformers\",\"name\":\"HF Transformers\",\"group\":\"library\",\"role\":\"model library\",\"formats\":\"HF Safetensors and compatible PyTorch .bin checkpoints + config/tokenizer\",\"modelExamples\":\"Qwen, Llama, Gemma, DeepSeek, Phi, VLMs and encoders\",\"purpose\":\"Text, vision, audio, multimodal, embedding, classification and generation.\",\"requirements\":\"Model architecture must be implemented\",\"documentation\":\"https://huggingface.co/docs/transformers/main/models\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"hf-diffusers\",\"name\":\"HF Diffusers\",\"group\":\"library\",\"role\":\"pipeline library\",\"formats\":\"Diffusers component folders/Safetensors; selected single-file .ckpt/.safetensors\",\"modelExamples\":\"Stable Diffusion, FLUX, Wan and supported video/audio diffusion\",\"purpose\":\"Image, video and audio generation when matching pipeline/model exists.\",\"requirements\":\"Dual-GPU handling is pipeline-specific\",\"documentation\":\"https://huggingface.co/docs/diffusers/index\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"hf-accelerate\",\"name\":\"HF Accelerate\",\"group\":\"library\",\"role\":\"device layer\",\"formats\":\"Uses existing PyTorch/HF checkpoints; not an independent model format\",\"modelExamples\":\"Any compatible PyTorch/Transformers model\",\"purpose\":\"Device placement, offload and multi-GPU execution support.\",\"requirements\":\"Not a standalone inference server\",\"documentation\":\"https://huggingface.co/docs/accelerate/main/usage_guides/big_modeling\",\"route\":\"device-layer\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"onnx-runtime\",\"name\":\"ONNX Runtime\",\"group\":\"library\",\"role\":\"runtime\",\"formats\":\"ONNX .onnx (+ external tensor data)\",\"modelExamples\":\"Exported language, vision, speech, embedding and diffusion graphs\",\"purpose\":\"Cross-platform inference with CUDA, CPU and other execution providers.\",\"requirements\":\"Export/operator compatibility required\",\"documentation\":\"https://onnxruntime.ai/docs/\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"onnx-runtime-genai\",\"name\":\"ONNX Runtime GenAI\",\"group\":\"library\",\"role\":\"generation layer\",\"formats\":\"Exported ONNX models + genai_config.json\",\"modelExamples\":\"Supported decoder LLMs after ONNX export/build\",\"purpose\":\"Adds token generation loop and KV-cache handling to ONNX Runtime.\",\"requirements\":\"GGUF can be conversion input, not raw runtime format\",\"documentation\":\"https://onnxruntime.ai/docs/genai/\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"openvino-genai\",\"name\":\"OpenVINO GenAI\",\"group\":\"library\",\"role\":\"runtime + pipelines\",\"formats\":\"OpenVINO IR .xml/.bin and supported conversion pipelines\",\"modelExamples\":\"Supported LLM, VLM, speech and diffusion architectures\",\"purpose\":\"Intel CPU/GPU/NPU-focused generative model inference.\",\"requirements\":\"Primarily a route for Intel hardware\",\"documentation\":\"https://docs.openvino.ai/2025/openvino-workflow-generative/inference-with-genai.html\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"nvidia-tensorrt\",\"name\":\"NVIDIA TensorRT\",\"group\":\"library\",\"role\":\"compiler + runtime\",\"formats\":\"ONNX input -> optimized TensorRT engine .plan\",\"modelExamples\":\"Exportable neural networks: vision, speech, diffusion and more\",\"purpose\":\"Accelerates compiled neural networks; LLM-specific tooling is TensorRT-LLM.\",\"requirements\":\"Engines tied to target hardware/build\",\"documentation\":\"https://docs.nvidia.com/deeplearning/tensorrt/latest/\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"tensorflow-keras\",\"name\":\"TensorFlow / Keras\",\"group\":\"library\",\"role\":\"tensor framework\",\"formats\":\"SavedModel, .keras, legacy H5; TFLite after conversion\",\"modelExamples\":\"Architecture/code dependent text, image, speech and video models\",\"purpose\":\"General model execution and authoring; no single universal LLM format.\",\"requirements\":\"GPU packaging varies by OS/version\",\"documentation\":\"https://www.tensorflow.org/guide/keras/serialization_and_saving\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"jax-flax\",\"name\":\"JAX / Flax\",\"group\":\"library\",\"role\":\"tensor framework\",\"formats\":\"Flax/Orbax checkpoints; framework-specific model weights\",\"modelExamples\":\"JAX implementations of LLM, diffusion and scientific models\",\"purpose\":\"High-performance numerical and model inference pipelines.\",\"requirements\":\"Often needs an explicit model implementation\",\"documentation\":\"https://flax.readthedocs.io/\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"apple-mlx\",\"name\":\"Apple MLX\",\"group\":\"library\",\"role\":\"tensor framework\",\"formats\":\"MLX .safetensors, .npz, .npy and limited tensor GGUF reads\",\"modelExamples\":\"Models implemented or converted for MLX\",\"purpose\":\"Apple Silicon tensor engine for language, image and audio workloads.\",\"requirements\":\"Apple-only; reading GGUF tensors != universal GGUF LLM inference\",\"documentation\":\"https://ml-explore.github.io/mlx/build/html/usage/saving_and_loading.html\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"ctranslate2\",\"name\":\"CTranslate2\",\"group\":\"library\",\"role\":\"inference engine\",\"formats\":\"Converted CTranslate2 model directories; imports Transformers/OpenNMT\",\"modelExamples\":\"Whisper, translation, encoder/decoder and selected LLMs\",\"purpose\":\"Fast CPU/GPU text and speech-adjacent transformer inference.\",\"requirements\":\"Conversion required from ordinary HF weights\",\"documentation\":\"https://github.com/OpenNMT/CTranslate2\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"sentence-transformers\",\"name\":\"Sentence Transformers\",\"group\":\"library\",\"role\":\"embedding library\",\"formats\":\"HF/Safetensors/PyTorch; supported ONNX/OpenVINO exports\",\"modelExamples\":\"Embedding and reranker models, e.g. MiniLM, E5, BGE\",\"purpose\":\"Retrieval embeddings, reranking and semantic similarity; not chat.\",\"requirements\":\"Good for local RAG pipeline, not video\",\"documentation\":\"https://sbert.net/docs/sentence_transformer/usage/efficiency.html\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"fastembed\",\"name\":\"FastEmbed\",\"group\":\"library\",\"role\":\"embedding library\",\"formats\":\"Curated ONNX model files\",\"modelExamples\":\"Text/image embedding and reranker families on its list\",\"purpose\":\"Fast local embeddings and reranking via ONNX Runtime.\",\"requirements\":\"Use curated compatibility list\",\"documentation\":\"https://qdrant.github.io/fastembed/\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"transformers-js\",\"name\":\"Transformers.js\",\"group\":\"library\",\"role\":\"browser / JS library\",\"formats\":\"Exported ONNX model repositories (via ONNX Runtime Web)\",\"modelExamples\":\"Compatible text, vision, audio and multimodal pipelines\",\"purpose\":\"Browser/Node inference; WebGPU or WASM where supported.\",\"requirements\":\"Not a raw GGUF loader\",\"documentation\":\"https://huggingface.co/docs/transformers.js/guides/webgpu\",\"route\":\"runner\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"comfyui\",\"name\":\"ComfyUI\",\"group\":\"media\",\"role\":\"visual workflow engine\",\"formats\":\"Safetensors checkpoints/components, LoRAs, VAEs; GGUF with compatible nodes\",\"modelExamples\":\"FLUX, SDXL, Wan, HunyuanVideo and compatible model workflows\",\"purpose\":\"Node graph for image and video generation; support depends on workflow/nodes.\",\"requirements\":\"Check VRAM per graph; dual GPU not automatic\",\"documentation\":\"https://docs.comfy.org/development/core-concepts/models\",\"route\":\"workflow\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"invokeai\",\"name\":\"InvokeAI\",\"group\":\"media\",\"role\":\"image workflow app\",\"formats\":\"Safetensors, Diffusers folders, legacy .ckpt; supported extensions vary\",\"modelExamples\":\"Stable Diffusion, FLUX and supported creative models\",\"purpose\":\"Image generation/editing, model manager and workflow tools.\",\"requirements\":\"Video support is model/workflow specific; not general\",\"documentation\":\"https://invoke.ai/concepts/models/\",\"route\":\"workflow\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"automatic1111-webui\",\"name\":\"AUTOMATIC1111 WebUI\",\"group\":\"media\",\"role\":\"image UI\",\"formats\":\"Stable Diffusion .safetensors and .ckpt checkpoints/LoRAs\",\"modelExamples\":\"Stable Diffusion 1.x/2.x/XL with supported extensions\",\"purpose\":\"Popular local image-generation interface; extension support varies.\",\"requirements\":\"Not a general LLM or video runtime\",\"documentation\":\"https://github.com/AUTOMATIC1111/stable-diffusion-webui\",\"route\":\"workflow\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"sd-webui-forge\",\"name\":\"SD WebUI Forge\",\"group\":\"media\",\"role\":\"image UI\",\"formats\":\"Diffusion .safetensors/.ckpt; selected GGUF components by model path\",\"modelExamples\":\"Stable Diffusion, FLUX and supported newer workflows\",\"purpose\":\"Local image generation with memory/performance-oriented backends.\",\"requirements\":\"Check exact workflow and plugin compatibility\",\"documentation\":\"https://github.com/lllyasviel/stable-diffusion-webui-forge\",\"route\":\"workflow\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"swarmui\",\"name\":\"SwarmUI\",\"group\":\"media\",\"role\":\"front end / backend host\",\"formats\":\"Inherits ComfyUI or selected backend formats\",\"modelExamples\":\"Image/video models available in configured backend\",\"purpose\":\"Multi-user image and video workflows over pluggable backends.\",\"requirements\":\"Format and VRAM determined by backend\",\"documentation\":\"https://github.com/mcmonkeyprojects/SwarmUI\",\"route\":\"workflow\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"stable-diffusion-cpp\",\"name\":\"stable-diffusion.cpp\",\"group\":\"media\",\"role\":\"diffusion engine\",\"formats\":\"Supported GGUF and Safetensors diffusion checkpoints/components\",\"modelExamples\":\"Stable Diffusion, FLUX and supported model architectures\",\"purpose\":\"C/C++ local image generation; support evolves by model family.\",\"requirements\":\"Check per-model CUDA build/options\",\"documentation\":\"https://github.com/leejet/stable-diffusion.cpp\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"whisper-cpp\",\"name\":\"whisper.cpp\",\"group\":\"media\",\"role\":\"speech engine\",\"formats\":\"whisper.cpp GGML .bin weights (converted Whisper models)\",\"modelExamples\":\"OpenAI Whisper sizes/languages\",\"purpose\":\"Offline speech transcription and translation; not text LLM chat.\",\"requirements\":\"Windows CPU/CUDA builds possible\",\"documentation\":\"https://github.com/ggml-org/whisper.cpp\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"faster-whisper\",\"name\":\"faster-whisper\",\"group\":\"media\",\"role\":\"speech library\",\"formats\":\"CTranslate2-converted Whisper model directory\",\"modelExamples\":\"OpenAI Whisper family\",\"purpose\":\"Fast automatic speech recognition; uses CTranslate2.\",\"requirements\":\"CUDA availability follows CTranslate2 build\",\"documentation\":\"https://github.com/SYSTRAN/faster-whisper\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"sherpa-onnx\",\"name\":\"sherpa-onnx\",\"group\":\"media\",\"role\":\"speech runtime\",\"formats\":\"ONNX + model-specific tokens/config files\",\"modelExamples\":\"Whisper, Zipformer, SenseVoice and supported TTS voices\",\"purpose\":\"Offline ASR, TTS, speaker recognition and VAD.\",\"requirements\":\"Model configuration differs by family\",\"documentation\":\"https://github.com/k2-fsa/sherpa-onnx\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"piper\",\"name\":\"Piper\",\"group\":\"media\",\"role\":\"TTS engine\",\"formats\":\"ONNX voice + matching .onnx.json config\",\"modelExamples\":\"Piper voice models\",\"purpose\":\"Fast local text-to-speech; no general LLM chat.\",\"requirements\":\"Good low-footprint offline speech output\",\"documentation\":\"https://github.com/rhasspy/piper\",\"route\":\"compatible-api\",\"install\":\"official-download\",\"support\":\"catalogued\"},{\"id\":\"webllm\",\"name\":\"WebLLM\",\"group\":\"edge\",\"role\":\"browser LLM runtime\",\"formats\":\"MLC compiled model weights + WebGPU model library\",\"modelExamples\":\"Supported small browser LLM families\",\"purpose\":\"Private browser-side text generation via WebGPU.\",\"requirements\":\"Browser GPU memory/feature limits\",\"documentation\":\"https://webllm.mlc.ai/\",\"route\":\"runner\",\"install\":\"platform-gated\",\"support\":\"catalogued\"},{\"id\":\"onnx-runtime-web\",\"name\":\"ONNX Runtime Web\",\"group\":\"edge\",\"role\":\"browser runtime\",\"formats\":\"ONNX .onnx model graph\",\"modelExamples\":\"Exported vision, audio, embedding and supported LLM graphs\",\"purpose\":\"WebGPU/WASM browser inference; low-level inference APIs.\",\"requirements\":\"Requires supported browser and operator set\",\"documentation\":\"https://onnxruntime.ai/docs/tutorials/web/\",\"route\":\"runner\",\"install\":\"platform-gated\",\"support\":\"catalogued\"},{\"id\":\"apple-core-ml\",\"name\":\"Apple Core ML\",\"group\":\"edge\",\"role\":\"platform runtime\",\"formats\":\"Core ML .mlmodel / .mlpackage; compiled .mlmodelc\",\"modelExamples\":\"Converted Apple-supported LLM, vision, speech and diffusion models\",\"purpose\":\"Apple device inference using CPU, GPU and Neural Engine.\",\"requirements\":\"Apple hardware only; conversion required\",\"documentation\":\"https://developer.apple.com/documentation/coreml\",\"route\":\"runner\",\"install\":\"platform-gated\",\"support\":\"catalogued\"},{\"id\":\"google-litert\",\"name\":\"Google LiteRT\",\"group\":\"edge\",\"role\":\"edge runtime\",\"formats\":\"TFLite .tflite; specialized generative runtime paths vary\",\"modelExamples\":\"Converted compact LLM/vision/speech models\",\"purpose\":\"Phone/edge inference; CPU/GPU/NPU backends by device.\",\"requirements\":\"Conversion and operator support required\",\"documentation\":\"https://ai.google.dev/edge/litert\",\"route\":\"runner\",\"install\":\"platform-gated\",\"support\":\"catalogued\"},{\"id\":\"executorch\",\"name\":\"ExecuTorch\",\"group\":\"edge\",\"role\":\"edge runtime\",\"formats\":\"Exported ExecuTorch .pte model program\",\"modelExamples\":\"Supported exported PyTorch LLM, vision and audio models\",\"purpose\":\"PyTorch edge/mobile inference with device backends.\",\"requirements\":\"PTE is compiled/exported, not raw .pt\",\"documentation\":\"https://docs.pytorch.org/executorch/stable/runtime.html\",\"route\":\"runner\",\"install\":\"platform-gated\",\"support\":\"catalogued\"},{\"id\":\"ncnn\",\"name\":\"ncnn\",\"group\":\"edge\",\"role\":\"edge runtime\",\"formats\":\"Converted ncnn .param + .bin files\",\"modelExamples\":\"Supported exported vision and LLM architectures\",\"purpose\":\"Low-footprint mobile CPU/Vulkan inference.\",\"requirements\":\"Requires ncnn conversion\",\"documentation\":\"https://github.com/Tencent/ncnn\",\"route\":\"runner\",\"install\":\"platform-gated\",\"support\":\"catalogued\"},{\"id\":\"mnn-mnn-llm\",\"name\":\"MNN / MNN-LLM\",\"group\":\"edge\",\"role\":\"edge runtime\",\"formats\":\"Converted MNN .mnn model + config/assets\",\"modelExamples\":\"Converted Qwen and other supported mobile/edge LLMs\",\"purpose\":\"Portable on-device vision and LLM inference.\",\"requirements\":\"Model conversion required\",\"documentation\":\"https://github.com/alibaba/MNN\",\"route\":\"runner\",\"install\":\"platform-gated\",\"support\":\"catalogued\"},{\"id\":\"paddle-fastdeploy\",\"name\":\"Paddle FastDeploy\",\"group\":\"edge\",\"role\":\"inference toolkit\",\"formats\":\"Paddle model .pdmodel/.pdiparams; ONNX/TensorRT through backend\",\"modelExamples\":\"Supported exported vision, OCR and NLP models\",\"purpose\":\"Multi-backend deployment toolkit; model type varies.\",\"requirements\":\"Backend-specific model conversion\",\"documentation\":\"https://github.com/PaddlePaddle/FastDeploy\",\"route\":\"runner\",\"install\":\"platform-gated\",\"support\":\"catalogued\"}]");
var PROVIDERS = [{
	id: "openai",
	label: "OpenAI API",
	apiOrigin: "https://api.openai.com",
	keyEnvironmentVariable: "OPENAI_API_KEY",
	documentation: "https://developers.openai.com/api/docs/models"
}, {
	id: "anthropic",
	label: "Anthropic API",
	apiOrigin: "https://api.anthropic.com",
	keyEnvironmentVariable: "ANTHROPIC_API_KEY",
	documentation: "https://docs.anthropic.com/en/api/messages"
}];
function runtimeById(id) {
	return RUNTIMES.find((runtime) => runtime.id === id);
}
function launchBundledLlama(modelPath, backend) {
	if (window.parent === window) return Promise.reject(/* @__PURE__ */ new Error("Open Helix in the desktop installer to launch the bundled server."));
	const requestId = crypto.randomUUID();
	return new Promise((resolve, reject) => {
		const timeout = setTimeout(() => finish(/* @__PURE__ */ new Error("The desktop shell did not respond.")), 15e3);
		function finish(error) {
			clearTimeout(timeout);
			window.removeEventListener("message", receive);
			if (error) reject(error);
			else resolve(selectedBackend ?? backend);
		}
		let selectedBackend;
		function receive(event) {
			if (event.source !== window.parent || event.data?.type !== "helix:launch-llama-result" || event.data.requestId !== requestId) return;
			selectedBackend = typeof event.data.backend === "string" ? event.data.backend : void 0;
			finish(event.data.error ? new Error(String(event.data.error)) : void 0);
		}
		window.addEventListener("message", receive);
		window.parent.postMessage({
			type: "helix:launch-llama",
			requestId,
			modelPath,
			backend
		}, "*");
	});
}
/** Which providers have credentials on this server. Never returns a key. */
var getProviderStatus = createServerFn({ method: "GET" }).handler(createSsrRpc("e462ecfa372f3839e93f4556613f1f612a049563d984a2fd1026165acd50079f"));
/** The provider's live model list. User-initiated; spends no tokens. */
var listProviderModels = createServerFn({ method: "POST" }).validator((input) => {
	if (!isProviderId(input?.provider)) throw new Error("Unknown provider");
	return { provider: input.provider };
}).handler(createSsrRpc("2a9ccb676764be6e0ddea48af89bdee7928136f716ecdaa35f22726aa721eabc"));
var inflight = null;
/** Load which providers have keys on the server, once per page load. */
function loadProviderStatus(force = false) {
	if (inflight && !force) return inflight;
	inflight = getProviderStatus().then((s) => useDesk.getState().setProviderStatus(s)).catch(() => {
		inflight = null;
	});
	return inflight;
}
function useProviderStatus() {
	const status = useDesk((s) => s.providerStatus);
	(0, import_react.useEffect)(() => {
		if (!status) loadProviderStatus();
	}, [status]);
	return status;
}
var FIELD = "h-11 w-full rounded-sm bg-dusk px-3 text-sm text-ink outline-none ring-1 ring-ink/10 focus-visible:ring-2 focus-visible:ring-accent";
function priceText(p) {
	return p ? `$${p.inputPerM}/$${p.outputPerM} per 1M` : "pricing not set";
}
/** Model ids to offer for a provider: catalog, env list, live list, current. */
function optionIds(provider, extra) {
	const ids = [
		...modelsFor(provider).map((m) => m.id),
		...extra.env,
		...extra.live,
		...extra.current ? [extra.current] : []
	];
	return [...new Set(ids)];
}
function ModelPicker() {
	const settings = useDesk((s) => s.settings);
	const patch = useDesk((s) => s.patchSettings);
	const statuses = useDesk((s) => s.providerStatus);
	const liveModels = useDesk((s) => s.liveModels);
	const setLiveModels = useDesk((s) => s.setLiveModels);
	const [draft, setDraft] = (0, import_react.useState)(settings.model);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [listError, setListError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => setDraft(settings.model), [settings.model]);
	const status = statuses?.find((s) => s.id === settings.provider);
	const commitDraft = () => {
		const next = draft.trim();
		if (next === settings.model) return;
		if (isValidModelId(next)) patch({ model: next });
		else setDraft(settings.model);
	};
	async function loadModels() {
		setLoading(true);
		setListError(null);
		try {
			const res = await listProviderModels({ data: { provider: settings.provider } });
			if (res.ok) setLiveModels(settings.provider, res.models);
			else setListError(res.error);
		} catch {
			setListError("Could not load models");
		} finally {
			setLoading(false);
		}
	}
	const meta = providerMeta(settings.provider);
	const listed = liveModels[settings.provider]?.length ?? 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-1.5 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted",
					children: "Model"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: `${settings.provider}|${settings.model}`,
					onChange: (e) => {
						const value = e.target.value;
						const cut = value.indexOf("|");
						patch({
							provider: value.slice(0, cut),
							model: value.slice(cut + 1)
						});
					},
					className: FIELD,
					children: PROVIDERS$1.map((p) => {
						const st = statuses?.find((s) => s.id === p.id);
						const ids = optionIds(p.id, {
							env: st?.envModels ?? [],
							live: liveModels[p.id] ?? [],
							current: settings.provider === p.id ? settings.model : void 0
						});
						const label = `${p.name}${st && !st.configured ? " (not set up)" : ""}`;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
							label,
							children: ids.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: `${p.id}|`,
								disabled: true,
								children: "Type a model id below"
							}) : ids.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: `${p.id}|${id}`,
								children: [
									id,
									" ·",
									" ",
									priceText(resolvePrice({
										provider: p.id,
										model: id
									}, settings.prices))
								]
							}, id))
						}, p.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block min-w-0 flex-1 space-y-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted",
						children: ["Model id at ", meta.name]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: draft,
						onChange: (e) => setDraft(e.target.value),
						onBlur: commitDraft,
						onKeyDown: (e) => {
							if (e.key === "Enter") commitDraft();
						},
						spellCheck: false,
						autoComplete: "off",
						className: `${FIELD} font-mono`
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					className: "h-11 shrink-0",
					disabled: loading || !status?.configured,
					onClick: () => void loadModels(),
					children: loading ? "Loading…" : "Load models"
				})]
			}),
			listError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-bad",
				children: listError
			}) : null,
			listed > 0 && !listError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-faint",
				children: [
					listed,
					" models from ",
					meta.name,
					" added to the list."
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriceEditor, {}, `${priceKey({
				provider: settings.provider,
				model: settings.model
			})}:${JSON.stringify(settings.prices[priceKey({
				provider: settings.provider,
				model: settings.model
			})] ?? null)}`)
		]
	});
}
function PriceEditor() {
	const settings = useDesk((s) => s.settings);
	const patch = useDesk((s) => s.patchSettings);
	const ref = {
		provider: settings.provider,
		model: settings.model
	};
	const key = priceKey(ref);
	const override = settings.prices[key];
	const listPrice = catalogModel(ref.provider, ref.model)?.price ?? null;
	const current = override ?? listPrice;
	const [input, setInput] = (0, import_react.useState)(current ? String(current.inputPerM) : "");
	const [output, setOutput] = (0, import_react.useState)(current ? String(current.outputPerM) : "");
	const [cached, setCached] = (0, import_react.useState)(current?.cachedPerM != null ? String(current.cachedPerM) : "");
	const parsed = {
		inputPerM: Number(input),
		outputPerM: Number(output),
		cachedPerM: cached.trim() === "" ? null : Number(cached)
	};
	const valid = input.trim() !== "" && output.trim() !== "" && [
		parsed.inputPerM,
		parsed.outputPerM,
		parsed.cachedPerM ?? 0
	].every((n) => Number.isFinite(n) && n >= 0 && n < 1e4);
	const save = () => {
		if (valid) patch({ prices: {
			...settings.prices,
			[key]: parsed
		} });
	};
	const clear = () => {
		const next = { ...settings.prices };
		delete next[key];
		patch({ prices: next });
	};
	const numField = (label, value, set, hint) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block min-w-0 space-y-1.5 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "number",
			inputMode: "decimal",
			step: "0.01",
			min: 0,
			value,
			placeholder: hint,
			onChange: (e) => set(e.target.value),
			className: `${FIELD} font-mono`
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Price for ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-ink",
						children: settings.model
					}),
					":",
					" ",
					override ? "your rates" : listPrice ? "list price" : "pricing not set"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2",
				children: [
					numField("Input $/1M", input, setInput),
					numField("Output $/1M", output, setOutput),
					numField("Cached $/1M", cached, setCached, "= input")
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					className: "h-10",
					disabled: !valid,
					onClick: save,
					children: "Save price"
				}), override ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					className: "h-10",
					onClick: clear,
					children: listPrice ? "Use list price" : "Clear price"
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, { children: "Cost uses the provider's billed amount when it reports one, otherwise these rates. Without a price, cost shows \"—\"." })
		]
	});
}
var THEMES = [
	{
		id: "system",
		label: "System"
	},
	{
		id: "light",
		label: "Light"
	},
	{
		id: "dark",
		label: "Dark"
	}
];
function statusOf(p, st) {
	if (!st) return { kind: "checking" };
	if (!st.configured) return p.baseUrlEnv ? {
		kind: "nokey",
		word: "Not set up"
	} : { kind: "nokey" };
	return p.keyOptional ? { kind: "local" } : { kind: "ready" };
}
function SettingsApp() {
	const settings = useDesk((s) => s.settings);
	const patch = useDesk((s) => s.patchSettings);
	const clearHistory = useDesk((s) => s.clearHistory);
	const resetUsage = useDesk((s) => s.resetUsage);
	const history = useDesk((s) => s.history);
	const [runtimeStatus, setRuntimeStatus] = (0, import_react.useState)(null);
	const [optionalRuntimeId, setOptionalRuntimeId] = (0, import_react.useState)("ollama");
	const [modelPath, setModelPath] = (0, import_react.useState)("");
	const [llamaBackend, setLlamaBackend] = (0, import_react.useState)("auto");
	const [launchMessage, setLaunchMessage] = (0, import_react.useState)("");
	const [launching, setLaunching] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const controller = new AbortController();
		const check = () => fetch("/api/runtime-status", { signal: controller.signal }).then((response) => response.ok ? response.json() : null).then((status) => {
			if (status) setRuntimeStatus(status);
		}).catch(() => {});
		check();
		const interval = setInterval(() => {
			check();
		}, 5e3);
		return () => {
			clearInterval(interval);
			controller.abort();
		};
	}, []);
	const optional = runtimeById(optionalRuntimeId);
	const statuses = useProviderStatus();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold tracking-tight",
				children: "Settings"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 text-sm text-muted",
				children: "Appearance, providers, model, serving GPU, and energy assumptions."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
				title: "Appearance",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "radiogroup",
					"aria-label": "Theme",
					className: "inline-flex rounded-sm bg-dusk p-1 ring-1 ring-ink/10",
					children: THEMES.map((t) => {
						const on = settings.theme === t.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "radio",
							"aria-checked": on,
							onClick: () => patch({ theme: t.id }),
							className: cn("h-9 rounded-xs px-4 text-sm transition-colors duration-150", on ? "bg-accent font-medium text-accent-fg" : "text-muted hover:text-ink"),
							children: t.label
						}, t.id);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, { children: "System follows your device's light or dark setting." })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
				title: "Providers",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: PROVIDERS$1.map((p) => {
						const st = statuses?.find((s) => s.id === p.id);
						const status = statusOf(p, st);
						const family = FAMILIES.find((f) => f.id === p.family)?.label;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center gap-3 rounded-md bg-ink/5 p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderMono, {
									id: p.id,
									large: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium",
											children: p.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "truncate font-mono text-xs text-muted",
											children: [
												p.baseUrlEnv ? `${p.baseUrlEnv} · ` : "",
												p.keyEnv,
												p.keyOptional ? " (optional)" : ""
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-faint",
											children: family
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderStatusTag, {
									kind: status.kind,
									word: status.word
								})
							]
						}, p.id);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, { children: "Keys live in server environment variables and never reach the browser. Set the variable on the server, then reload. The custom endpoint takes any OpenAI-compatible base URL, such as Ollama, vLLM or LM Studio." })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Model",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModelPicker, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
				title: "Runtime connections",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 text-sm",
						children: [["llama-cpp", "lm-studio"].map((id) => {
							const runtime = runtimeById(id);
							const probe = runtimeStatus?.local[id];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: runtime?.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-right text-muted",
									children: probe?.status === "available" ? `Connected · ${probe.models.length} model(s)` : probe?.details ?? "Checking local server…"
								})]
							}, id);
						}), PROVIDERS.map((provider) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: provider.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-right text-muted",
								children: runtimeStatus?.providers[provider.id].configured ? "Key configured · no request sent" : "Connector included · API key needed"
							})]
						}, provider.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, { children: "A connector is included in Helix; model weights and cloud accounts are separate. LM Studio is installed separately. Checking status does not run a model or incur API usage." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1.5 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: "Local GGUF model path (Windows desktop)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: modelPath,
							onChange: (event) => setModelPath(event.target.value),
							placeholder: "C:\\\\Models\\\\model.gguf",
							className: "h-11 w-full rounded-sm bg-dusk px-3 text-sm text-ink outline-none ring-1 ring-ink/10"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1.5 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: "llama.cpp processing"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: llamaBackend,
							onChange: (event) => setLlamaBackend(event.target.value),
							className: "h-11 w-full rounded-sm bg-dusk px-3 text-sm text-ink outline-none ring-1 ring-ink/10",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "auto",
									children: "Automatic: NVIDIA CUDA if detected, otherwise CPU"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "cuda",
									children: "NVIDIA CUDA"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "cpu",
									children: "CPU"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: launching || !modelPath.trim(),
						onClick: async () => {
							setLaunching(true);
							setLaunchMessage("");
							try {
								const selected = await launchBundledLlama(modelPath, llamaBackend);
								setLaunchMessage(`llama.cpp ${selected.toUpperCase()} started. The model may take a moment to load; status updates here automatically.`);
							} catch (error) {
								setLaunchMessage(error instanceof Error ? error.message : "Could not start llama.cpp.");
							} finally {
								setLaunching(false);
							}
						},
						children: "Launch bundled llama.cpp"
					}),
					launchMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "text-xs text-muted",
						children: launchMessage
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
				title: "Other runtimes",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block space-y-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted",
						children: [
							"Find one of the other ",
							RUNTIMES.length - 2,
							" catalogued systems"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: optionalRuntimeId,
						onChange: (e) => setOptionalRuntimeId(e.target.value),
						className: "h-11 w-full rounded-sm bg-dusk px-3 text-sm text-ink outline-none ring-1 ring-ink/10",
						children: RUNTIMES.filter((runtime) => runtime.id !== "llama-cpp" && runtime.id !== "lm-studio").map((runtime) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: runtime.id,
							children: runtime.name
						}, runtime.id))
					})]
				}), optional && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Note, { children: [
					optional.purpose,
					" ",
					optional.requirements,
					" Integration: catalogued; not verified."
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: optional.documentation,
					target: "_blank",
					rel: "noopener noreferrer",
					className: "inline-block rounded-sm bg-dusk px-3 py-2 text-sm text-ink ring-1 ring-ink/10",
					children: "Open official installation information"
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
				title: "Serving GPU (estimates)",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: settings.gpu,
					onChange: (e) => patch({ gpu: e.target.value }),
					className: "h-11 w-full rounded-sm bg-dusk px-3 text-sm text-ink outline-none ring-1 ring-ink/10 focus-visible:ring-2 focus-visible:ring-accent",
					children: GPU_PROFILES.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: g.id,
						children: [
							g.name,
							" · ",
							g.tdpW,
							" W · ",
							g.vramGB,
							" GB"
						]
					}, g.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, { children: "Used for KV / VRAM / watt math. Hosted APIs do not expose the GPUs behind them." })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
				title: "Energy",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block space-y-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted",
						children: "Electricity ($/kWh)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						step: "0.01",
						min: 0,
						value: settings.kwhUsd,
						onChange: (e) => patch({ kwhUsd: Number(e.target.value) }),
						className: "h-11 w-full rounded-sm bg-dusk px-3 font-mono text-ink outline-none ring-1 ring-ink/10 focus-visible:ring-2 focus-visible:ring-accent"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block space-y-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted",
						children: "Grid carbon (g CO₂ / kWh)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						step: "1",
						min: 0,
						value: settings.carbonGPerKwh,
						onChange: (e) => patch({ carbonGPerKwh: Number(e.target.value) }),
						className: "h-11 w-full rounded-sm bg-dusk px-3 font-mono text-ink outline-none ring-1 ring-ink/10 focus-visible:ring-2 focus-visible:ring-accent"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
				title: "Session",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted",
					children: [history.length, " stored benches on this device."]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: clearHistory,
						children: "Clear history"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: resetUsage,
						children: "Reset usage"
					})]
				})]
			})
		]
	});
}
function RecycleApp() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full flex-col items-center justify-center gap-2 p-8 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm font-medium",
			children: "Recycle Bin is empty"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "max-w-xs text-xs text-faint",
			children: "Closed windows are not discarded. Reopen them from the desktop or Start."
		})]
	});
}
var PROBE = "In two short sentences, define time-to-first-token and time-per-output-token for large language models.";
var TIP = {
	background: "var(--color-mica)",
	border: "1px solid var(--color-hairline)",
	borderRadius: 8,
	fontSize: 12
};
function TelemetryApp() {
	const history = useDesk((s) => s.history);
	const quality = useDesk((s) => s.quality);
	const settings = useDesk((s) => s.settings);
	const liveRunning = useDesk((s) => s.liveRunning);
	const openApp = useDesk((s) => s.openApp);
	const last = history[0];
	const gpu = gpuMeta(settings.gpu);
	const seq = last ? last.promptTokens + last.completionTokens : 4096;
	const kv = kvCacheBytes(seq);
	const peak = peakVramBytes(seq);
	const sm = last ? smEfficiency(last.outputTps, seq, settings.gpu) : null;
	const chart = [...history].reverse().map((r, i) => ({
		i: i + 1,
		ttft: r.ttftMs,
		tps: r.outputTps,
		tpot: r.tpotMs
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold tracking-tight",
					children: "LLM telemetry"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted",
					children: ["Live speed, memory, quality, and cost for", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderBadge, {
						provider: settings.provider,
						model: settings.model
					})]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: liveRunning,
						onClick: () => void probe(),
						children: liveRunning ? "Probing…" : "Quick probe"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => openApp("bench"),
						children: "Bench Lab"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "TTFT",
						value: fmtMs(last?.ttftMs),
						hint: "Request → first token",
						tone: last && last.ttftMs < 800 ? "ok" : last ? "warn" : "ink"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Output",
						value: fmtTps(last?.outputTps),
						hint: "Generation throughput"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "TPOT",
						value: fmtMs(last?.tpotMs),
						hint: "Avg. inter-token time"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						label: "Prompt",
						value: fmtTps(last?.promptTps),
						hint: "Tokens / TTFT (incl. queue)"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Latency across runs",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-40 rounded-md bg-ink/5 p-2",
					children: chart.length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyChart, { text: "Run two probes to plot TTFT and throughput." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
							data: chart,
							margin: {
								top: 8,
								right: 8,
								left: 0,
								bottom: 0
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									stroke: "var(--color-chart-grid)",
									vertical: false
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									dataKey: "i",
									hide: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, { hide: true }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
									contentStyle: TIP,
									labelFormatter: (v) => `Run ${String(v)}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
									type: "monotone",
									dataKey: "ttft",
									stroke: "var(--color-accent)",
									fill: "var(--color-accent)",
									fillOpacity: .12,
									name: "TTFT ms"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
									type: "monotone",
									dataKey: "tps",
									stroke: "var(--color-ok)",
									fill: "var(--color-ok)",
									fillOpacity: .08,
									name: "t/s"
								})
							]
						})
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 md:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: "Memory & hardware",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "KV cache",
								value: fmtBytes(kv),
								hint: `${seq.toLocaleString()} tokens`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "Peak VRAM",
								value: fmtBytes(peak),
								hint: `${gpu.name} · estimate`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "SM / GPU",
								value: fmtPct(sm?.smPct),
								hint: gpu.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "Cache hit",
								value: fmtPct(last?.cacheHitPct),
								hint: last ? `${last.cachedTokens} cached` : "Prompt cache"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, { children: "VRAM and SM figures are serving estimates (weights + KV + activations). CUDA counters are not exposed by the API." })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					title: "Quality & cost",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "MMLU",
								value: quality?.mmlu != null ? fmtPct(quality.mmlu * 100) : "—",
								hint: "General knowledge"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "GSM8K",
								value: quality?.gsm8k != null ? fmtPct(quality.gsm8k * 100) : "—",
								hint: "Grade-school math"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "HumanEval",
								value: quality?.humanEval != null ? fmtPct(quality.humanEval * 100) : "—",
								hint: "Coding tests"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
								label: "Last cost",
								value: fmtUsd(last?.costUsd),
								hint: last ? `${last.promptTokens}+${last.completionTokens} tok` : "Per request"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 pt-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								className: "h-10",
								onClick: () => openApp("eval"),
								children: "Run evals"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "quiet",
								className: "h-10",
								onClick: () => openApp("hardware"),
								children: "Hardware"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "quiet",
								className: "h-10",
								onClick: () => openApp("cost"),
								children: "Cost ledger"
							})
						]
					})]
				})]
			})
		]
	});
}
function EmptyChart({ text }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex h-full items-center justify-center px-4 text-center text-sm text-faint",
		children: text
	});
}
async function probe() {
	const { settings, setLive, pushRun, openApp } = useDesk.getState();
	if (useDesk.getState().liveRunning) return;
	openApp("bench");
	setLive({
		running: true,
		text: "",
		error: null
	});
	try {
		const metrics = await runBench({
			prompt: PROBE,
			provider: settings.provider,
			model: settings.model,
			price: resolvePrice(settings, settings.prices),
			maxTokens: 80,
			live: { onToken: (piece) => {
				setLive({ text: useDesk.getState().liveText + piece });
			} }
		});
		setLive({
			running: false,
			text: metrics.outputText
		});
		pushRun(metrics);
	} catch (err) {
		setLive({
			running: false,
			error: err instanceof Error ? err.message : "Probe failed"
		});
	}
}
var APPS = [
	{
		id: "dashboard",
		title: "Dashboard",
		hint: "Mission control overview",
		icon: LayoutDashboard,
		View: DashboardApp,
		pin: true,
		desktop: true
	},
	{
		id: "telemetry",
		title: "Telemetry",
		hint: "Speed, quality, cost",
		icon: Activity,
		View: TelemetryApp,
		pin: true,
		desktop: true
	},
	{
		id: "bench",
		title: "Bench Lab",
		hint: "Stream a live probe",
		icon: Gauge,
		View: BenchApp,
		pin: true,
		desktop: true
	},
	{
		id: "eval",
		title: "Eval Suite",
		hint: "MMLU, math, code, RAG",
		icon: FlaskConical,
		View: EvalApp,
		pin: true,
		desktop: true
	},
	{
		id: "hardware",
		title: "Hardware",
		hint: "VRAM, KV, SM, host",
		icon: Cpu,
		View: HardwareApp,
		pin: true,
		desktop: true
	},
	{
		id: "cost",
		title: "Cost Ledger",
		hint: "Dollars, watts, carbon",
		icon: Leaf,
		View: CostApp,
		pin: true,
		desktop: true
	},
	{
		id: "settings",
		title: "Settings",
		hint: "Model and energy",
		icon: Settings2,
		View: SettingsApp,
		pin: false,
		desktop: true
	},
	{
		id: "recycle",
		title: "Recycle Bin",
		hint: "Empty",
		icon: Trash2,
		View: RecycleApp,
		pin: false,
		desktop: true
	}
];
function appMeta(id) {
	return APPS.find((a) => a.id === id) ?? APPS[0];
}
function StartMenu() {
	const search = useDesk((s) => s.search);
	const setSearch = useDesk((s) => s.setSearch);
	const openApp = useDesk((s) => s.openApp);
	const setAsleep = useDesk((s) => s.setAsleep);
	const setStart = useDesk((s) => s.setStart);
	const q = search.trim().toLowerCase();
	const listed = APPS.filter((a) => !q || a.title.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none absolute inset-x-0 bottom-[60px] z-40 flex justify-center px-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pointer-events-auto w-full max-w-[560px] origin-bottom rounded-lg bg-mica p-4 shadow-[var(--shadow-window)]",
			role: "dialog",
			"aria-label": "Start",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex h-11 items-center gap-2 rounded-sm bg-dusk px-3 ring-1 ring-ink/10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
						className: "size-4 text-faint",
						strokeWidth: 1.75
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: search,
						onChange: (e) => setSearch(e.target.value),
						placeholder: "Search apps",
						className: "h-full w-full bg-transparent text-sm text-ink outline-none placeholder:text-faint",
						autoFocus: true
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 mb-2 text-xs font-medium tracking-wide text-muted uppercase",
					children: "Pinned"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 gap-2 sm:grid-cols-4",
					children: listed.map((app) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							openApp(app.id);
							setSearch("");
						},
						className: cn("flex flex-col items-center gap-2 rounded-md px-2 py-3 text-center hover:bg-ink/8"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex size-11 items-center justify-center rounded-sm bg-ink/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(app.icon, {
								className: "size-5",
								strokeWidth: 1.6
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-medium",
							children: app.title
						})]
					}, app.id))
				}),
				listed.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-6 text-center text-sm text-faint",
					children: "No matching apps"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex items-center justify-between border-t border-hairline pt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted",
						children: "Helix"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "flex size-11 items-center justify-center rounded-sm text-muted hover:bg-ink/10 hover:text-ink",
						"aria-label": "Sleep",
						onClick: () => {
							setStart(false);
							setAsleep(true);
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Power, {
							className: "size-4",
							strokeWidth: 1.75
						})
					})]
				})
			]
		})
	});
}
/** Roll per-provider totals up into the three families, always all three. */
function usageByFamily(usage) {
	const rows = FAMILIES.map((f) => {
		const members = PROVIDERS$1.filter((p) => p.family === f.id);
		const sum = (pick) => members.reduce((acc, p) => acc + (usage[p.id] ? pick(usage[p.id]) : 0), 0);
		const inputTokens = sum((u) => u.inputTokens);
		const outputTokens = sum((u) => u.outputTokens);
		return {
			family: f.id,
			label: f.label,
			series: f.series,
			calls: sum((u) => u.calls),
			tokens: inputTokens + outputTokens,
			inputTokens,
			outputTokens,
			costUsd: sum((u) => u.costUsd),
			unpricedCalls: sum((u) => u.unpricedCalls),
			share: 0
		};
	});
	const total = rows.reduce((a, r) => a + r.tokens, 0);
	return rows.map((r) => ({
		...r,
		share: total > 0 ? r.tokens / total : 0
	}));
}
/**
* Lay the slices out on a ring of `circumference`, starting at 12 o'clock,
* with `gap` units between neighbouring non-empty slices.
*/
function donutArcs(rows, circumference, gap = 0) {
	const live = rows.filter((r) => r.share > 0);
	const gaps = live.length > 1 ? gap : 0;
	let cursor = 0;
	return live.map((r) => {
		const span = r.share * circumference;
		const arc = {
			series: r.series,
			length: Math.max(0, span - gaps),
			offset: -cursor
		};
		cursor += span;
		return arc;
	});
}
var SERIES_VAR = {
	1: "var(--color-series-1)",
	2: "var(--color-series-2)",
	3: "var(--color-series-3)"
};
function useFamilies() {
	return usageByFamily(useDesk((s) => s.usage));
}
function Ring({ rows, size, stroke, className }) {
	const r = (size - stroke) / 2;
	const c = 2 * Math.PI * r;
	const arcs = donutArcs(rows, c, size > 40 ? 2 : 1.5);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: `0 0 ${size} ${size}`,
		className: cn("-rotate-90", className),
		"aria-hidden": true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: size / 2,
			cy: size / 2,
			r,
			fill: "none",
			stroke: "var(--color-hairline)",
			strokeWidth: stroke
		}), arcs.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: size / 2,
			cy: size / 2,
			r,
			fill: "none",
			stroke: SERIES_VAR[a.series],
			strokeWidth: stroke,
			strokeDasharray: `${a.length} ${c - a.length}`,
			strokeDashoffset: a.offset
		}, a.series))]
	});
}
function summary(rows) {
	if (rows.reduce((a, r) => a + r.tokens, 0) === 0) return "Provider usage: no calls yet.";
	return `Provider usage by tokens: ${rows.map((r) => `${r.label} ${Math.round(r.share * 100)}%`).join(", ")}.`;
}
function spend(r) {
	if (r.calls === 0) return "—";
	if (r.calls === r.unpricedCalls) return "pricing not set";
	return fmtUsd(r.costUsd) + (r.unpricedCalls > 0 ? "+" : "");
}
/** Donut plus legend: all three provider families, always listed. Spend lives in UsageTable. */
function UsageDonut({ compact = false }) {
	const rows = useFamilies();
	const total = rows.reduce((a, r) => a + r.tokens, 0);
	const size = compact ? 88 : 112;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-4",
		role: "group",
		"aria-label": "Provider usage",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative shrink-0",
			role: "img",
			"aria-label": summary(rows),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ring, {
				rows,
				size,
				stroke: compact ? 12 : 14
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute inset-0 flex flex-col items-center justify-center text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-sm tabular leading-tight text-ink",
					children: fmtCompact(total)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[11px] leading-tight text-muted",
					children: "tokens"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "min-w-0 flex-1 space-y-1.5",
			children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-center gap-2 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "size-2.5 shrink-0 rounded-[2px]",
						style: { background: SERIES_VAR[r.series] },
						"aria-hidden": true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "min-w-0 flex-1 truncate text-ink",
						children: r.label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono tabular text-muted",
						children: total > 0 ? `${Math.round(r.share * 100)}%` : "0%"
					})
				]
			}, r.family))
		})]
	});
}
/** 24px ring for the taskbar tray. */
function UsageMiniRing() {
	const rows = useFamilies();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		role: "img",
		"aria-label": summary(rows),
		className: "inline-flex",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ring, {
			rows,
			size: 22,
			stroke: 4
		})
	});
}
/** Per-family detail used in the tray flyout. */
function UsageTable() {
	const rows = useFamilies();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
		className: "w-full text-xs",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
			className: "text-left text-faint",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					className: "pb-1 font-normal",
					children: "Family"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					className: "pb-1 text-right font-normal",
					children: "Calls"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					className: "pb-1 text-right font-normal",
					children: "Tokens"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					className: "pb-1 text-right font-normal",
					children: "Spend"
				})
			]
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
			className: "font-mono tabular",
			children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					className: "py-0.5 font-sans text-ink",
					children: r.label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					className: "py-0.5 text-right text-muted",
					children: r.calls
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					className: "py-0.5 text-right text-muted",
					children: fmtCompact(r.tokens)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					className: "py-0.5 text-right text-muted",
					children: spend(r)
				})
			] }, r.family))
		})]
	});
}
function Taskbar({ now }) {
	const windows = useDesk((s) => s.windows);
	const focused = useDesk((s) => s.focused);
	const startOpen = useDesk((s) => s.startOpen);
	const flyout = useDesk((s) => s.flyout);
	const openApp = useDesk((s) => s.openApp);
	const toggleMin = useDesk((s) => s.toggleMin);
	const setStart = useDesk((s) => s.setStart);
	const setFlyout = useDesk((s) => s.setFlyout);
	const notice = useDesk((s) => s.notice);
	const last = useDesk((s) => s.history[0]);
	const running = new Set(windows.map((w) => w.id));
	const pins = APPS.filter((a) => a.pin);
	const extras = windows.filter((w) => !pins.some((p) => p.id === w.id));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none absolute inset-x-0 bottom-0 z-50 flex justify-center px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pointer-events-auto relative flex h-14 w-full max-w-[920px] items-center gap-1 rounded-md bg-taskbar px-1.5 shadow-[var(--shadow-window)] backdrop-blur-xl md:h-12 md:w-auto md:min-w-[540px]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Start",
					onClick: () => setStart(!startOpen),
					className: cn("flex size-11 items-center justify-center rounded-sm text-ink transition-colors duration-150 md:size-10", startOpen ? "bg-ink/12" : "hover:bg-ink/10"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelixMark, { className: "size-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Search",
					onClick: () => setStart(true),
					className: "hidden size-10 items-center justify-center rounded-sm text-muted hover:bg-ink/10 hover:text-ink sm:flex",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
						className: "size-4",
						strokeWidth: 1.75
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-1 h-5 w-px bg-hairline" }),
				pins.map((app) => {
					const open = running.has(app.id);
					const isFocused = focused === app.id && open;
					const minimized = windows.find((w) => w.id === app.id)?.minimized;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						title: app.title,
						onClick: () => {
							if (!open) openApp(app.id);
							else if (isFocused && !minimized) toggleMin(app.id);
							else openApp(app.id);
						},
						className: cn("relative flex size-11 items-center justify-center rounded-sm text-ink transition-colors duration-150 md:size-10", isFocused ? "bg-ink/14" : "hover:bg-ink/10"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(app.icon, {
							className: "size-4",
							strokeWidth: 1.75
						}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("absolute bottom-1 left-1/2 h-0.5 w-3 -translate-x-1/2 rounded-full", isFocused ? "bg-accent" : "bg-muted") }) : null]
					}, app.id);
				}),
				extras.map((w) => {
					const meta = appMeta(w.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						title: meta.title,
						onClick: () => openApp(w.id),
						className: cn("relative flex size-11 items-center justify-center rounded-sm hover:bg-ink/10 md:size-10", focused === w.id ? "bg-ink/14" : ""),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(meta.icon, {
							className: "size-4",
							strokeWidth: 1.75
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute bottom-1 left-1/2 h-0.5 w-3 -translate-x-1/2 rounded-full bg-accent" })]
					}, w.id);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ml-auto flex items-center pl-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-label": "Provider usage and system status",
						"aria-expanded": flyout === "tray",
						onClick: () => setFlyout(flyout === "tray" ? "none" : "tray"),
						className: cn("flex h-11 items-center gap-2 rounded-sm px-2 text-left md:h-10", flyout === "tray" ? "bg-ink/12" : "hover:bg-ink/10"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsageMiniRing, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "hidden sm:block",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block font-mono text-xs tabular leading-tight text-ink",
								children: last ? `${last.outputTps.toFixed(0)} t/s` : "idle"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-faint",
								children: notice ? "notice" : "usage"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setFlyout(flyout === "clock" ? "none" : "clock"),
						className: cn("h-11 min-w-[4.5rem] rounded-sm px-2 text-right md:h-10", flyout === "clock" ? "bg-ink/12" : "hover:bg-ink/10"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-mono text-xs tabular leading-tight",
							children: now.toLocaleTimeString(void 0, {
								hour: "numeric",
								minute: "2-digit"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-faint",
							children: now.toLocaleDateString(void 0, {
								month: "short",
								day: "numeric"
							})
						})]
					})]
				}),
				flyout === "clock" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClockFlyout, { now }) : null,
				flyout === "tray" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrayFlyout, {}) : null
			]
		})
	});
}
function ClockFlyout({ now }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute right-2 bottom-[calc(100%+8px)] w-64 rounded-md bg-mica p-4 shadow-[var(--shadow-window)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "font-mono text-3xl tabular tracking-tight",
			children: now.toLocaleTimeString(void 0, {
				hour: "numeric",
				minute: "2-digit",
				second: "2-digit"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-1 text-sm text-muted",
			children: now.toLocaleDateString(void 0, {
				weekday: "long",
				month: "long",
				day: "numeric"
			})
		})]
	});
}
function TrayFlyout() {
	const last = useDesk((s) => s.history[0]);
	const notice = useDesk((s) => s.notice);
	const setNotice = useDesk((s) => s.setNotice);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute right-2 bottom-[calc(100%+8px)] w-[min(22rem,calc(100vw-1.5rem))] rounded-md bg-mica p-4 shadow-[var(--shadow-window)] md:right-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium",
				children: "Provider usage"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsageDonut, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsageTable, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-3 h-px bg-hairline" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium",
				children: "System"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs leading-relaxed text-muted",
				children: notice ?? "No alerts. Run a probe to fill telemetry."
			}),
			last ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 font-mono text-xs text-faint",
				children: [
					last.model,
					" · TTFT ",
					Math.round(last.ttftMs),
					" ms · ",
					last.outputTps.toFixed(1),
					" t/s"
				]
			}) : null,
			notice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-3 text-xs text-accent hover:text-ink",
				onClick: () => setNotice(null),
				children: "Dismiss"
			}) : null
		]
	});
}
function WindowFrame({ win }) {
	const focused = useDesk((s) => s.focused === win.id);
	const focusApp = useDesk((s) => s.focusApp);
	const closeApp = useDesk((s) => s.closeApp);
	const toggleMin = useDesk((s) => s.toggleMin);
	const toggleMax = useDesk((s) => s.toggleMax);
	const moveApp = useDesk((s) => s.moveApp);
	const resizeApp = useDesk((s) => s.resizeApp);
	const meta = appMeta(win.id);
	const View = meta.View;
	const drag = (0, import_react.useRef)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: cn("desk-window pointer-events-auto absolute z-20 flex flex-col overflow-hidden bg-mica text-ink shadow-[var(--shadow-window)]", win.maximized ? "inset-0 h-full w-full rounded-none" : "rounded-lg max-tab:inset-0! max-tab:h-full! max-tab:max-h-none! max-tab:w-full! max-tab:max-w-none! max-tab:rounded-none", win.minimized && "pointer-events-none hidden"),
		style: win.maximized ? { zIndex: win.z } : {
			left: win.x,
			top: win.y,
			width: win.w,
			height: win.h,
			maxWidth: `max(360px, calc(100% - ${win.x}px - 8px))`,
			maxHeight: `max(240px, calc(100% - ${win.y}px - 8px))`,
			zIndex: win.z
		},
		onPointerDown: () => focusApp(win.id),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: cn("flex h-10 shrink-0 items-center select-none", focused ? "bg-mica-2" : "bg-mica"),
				onPointerDown: (e) => {
					if (win.maximized) return;
					if (e.target.closest("[data-caption]")) return;
					focusApp(win.id);
					drag.current = {
						dx: e.clientX - win.x,
						dy: e.clientY - win.y
					};
					e.currentTarget.setPointerCapture(e.pointerId);
				},
				onPointerMove: (e) => {
					if (!drag.current) return;
					const bounds = e.currentTarget.closest("[data-workarea]")?.getBoundingClientRect();
					const maxX = (bounds?.width ?? 1200) - 80;
					const maxY = (bounds?.height ?? 800) - 48;
					moveApp(win.id, clamp(e.clientX - drag.current.dx, -win.w + 80, maxX), clamp(e.clientY - drag.current.dy, 0, maxY));
				},
				onPointerUp: () => {
					drag.current = null;
				},
				onDoubleClick: () => toggleMax(win.id),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-w-0 flex-1 items-center gap-2 pl-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(meta.icon, {
						className: "size-3.5 text-muted",
						strokeWidth: 1.75
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate text-xs font-medium",
						children: meta.title
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex h-full",
					"data-caption": true,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CaptionBtn, {
							label: "Minimize",
							onClick: () => toggleMin(win.id),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "size-3.5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CaptionBtn, {
							label: "Maximize",
							onClick: () => toggleMax(win.id),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "size-3" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CaptionBtn, {
							label: "Close",
							danger: true,
							onClick: () => closeApp(win.id),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "win-scroll min-h-0 flex-1 overflow-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
			}),
			win.maximized ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute right-0 bottom-0 hidden size-4 cursor-se-resize tab:block",
				onPointerDown: (e) => {
					e.stopPropagation();
					const start = {
						x: e.clientX,
						y: e.clientY,
						w: win.w,
						h: win.h
					};
					const move = (ev) => {
						resizeApp(win.id, start.w + (ev.clientX - start.x), start.h + (ev.clientY - start.y));
					};
					const up = () => {
						window.removeEventListener("pointermove", move);
						window.removeEventListener("pointerup", up);
					};
					window.addEventListener("pointermove", move);
					window.addEventListener("pointerup", up);
				}
			})
		]
	});
}
function CaptionBtn({ children, onClick, danger, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": label,
		onClick: (e) => {
			e.stopPropagation();
			onClick();
		},
		className: cn("flex h-full w-11 items-center justify-center text-muted transition-colors duration-150", danger ? "hover:bg-bad hover:text-bad-fg" : "hover:bg-ink/10 hover:text-ink"),
		children
	});
}
async function gpuName() {
	const nav = navigator;
	try {
		const adapter = await nav.gpu?.requestAdapter();
		if (!adapter) return null;
		if (adapter.info?.device) return adapter.info.device;
		if (adapter.info?.description) return adapter.info.description;
		if (adapter.requestAdapterInfo) {
			const info = await adapter.requestAdapterInfo();
			return info.device || info.description || null;
		}
	} catch {
		return null;
	}
	return null;
}
var cachedGpu;
async function sampleHost() {
	if (cachedGpu === void 0) cachedGpu = await gpuName();
	const mem = performance.memory;
	const deviceMemory = navigator.deviceMemory;
	return {
		at: Date.now(),
		heapUsed: mem?.usedJSHeapSize ?? null,
		heapLimit: mem?.jsHeapSizeLimit ?? null,
		cores: navigator.hardwareConcurrency || 0,
		deviceMemoryGb: deviceMemory ?? null,
		gpuName: cachedGpu ?? null
	};
}
var subscribeHydration = (onChange) => useDesk.persist.onFinishHydration(onChange);
var getHydrated = () => useDesk.persist.hasHydrated();
var getServerHydrated = () => false;
/** Keeps <html data-theme> in step with the setting and, on System, the OS. */
function useThemeSync() {
	const pref = useDesk((s) => s.settings.theme);
	const hydrated = (0, import_react.useSyncExternalStore)(subscribeHydration, getHydrated, getServerHydrated);
	(0, import_react.useEffect)(() => {
		if (!hydrated) return;
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		const sync = () => applyTheme(resolveTheme(pref, media.matches));
		sync();
		if (pref !== "system") return;
		media.addEventListener("change", sync);
		return () => media.removeEventListener("change", sync);
	}, [pref, hydrated]);
}
function Desktop() {
	const windows = useDesk((s) => s.windows);
	const startOpen = useDesk((s) => s.startOpen);
	const asleep = useDesk((s) => s.asleep);
	const setStart = useDesk((s) => s.setStart);
	const setFlyout = useDesk((s) => s.setFlyout);
	const setAsleep = useDesk((s) => s.setAsleep);
	const openApp = useDesk((s) => s.openApp);
	const setHost = useDesk((s) => s.setHost);
	const [now, setNow] = (0, import_react.useState)(() => /* @__PURE__ */ new Date());
	const hasOpen = windows.some((w) => !w.minimized);
	useThemeSync();
	(0, import_react.useEffect)(() => {
		useDesk.persist.rehydrate();
		const tick = window.setInterval(() => setNow(/* @__PURE__ */ new Date()), 1e3);
		let live = true;
		const hostTick = window.setInterval(() => {
			sampleHost().then((h) => {
				if (live) setHost(h);
			});
		}, 2e3);
		sampleHost().then((h) => {
			if (live) setHost(h);
		});
		return () => {
			live = false;
			window.clearInterval(tick);
			window.clearInterval(hostTick);
		};
	}, [setHost]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative h-dvh w-full overflow-hidden bg-dusk text-ink",
		"data-open": hasOpen ? "1" : "0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "sr-only",
				children: "Helix LLM desktop"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "/wallpaper.jpg",
				alt: "",
				className: "absolute inset-0 size-full object-cover",
				crossOrigin: "anonymous"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-scrim/30" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-desktop": true,
				className: "absolute inset-0 bottom-16",
				onPointerDown: (e) => {
					if (e.target === e.currentTarget) {
						setStart(false);
						setFlyout("none");
					}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: cn("desk-icons absolute top-3 left-2 z-10 flex flex-col gap-1 p-1", "max-tab:inset-x-2 max-tab:grid max-tab:grid-cols-3 max-tab:gap-2", hasOpen && "max-tab:hidden"),
						"aria-label": "Desktop",
						children: APPS.filter((a) => a.desktop).map((app) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => openApp(app.id),
							className: "flex w-20 flex-col items-center gap-1 rounded-sm px-1 py-2 text-on-photo hover:bg-on-photo/10 max-tab:w-auto",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex size-11 items-center justify-center rounded-sm bg-mica/80 text-ink shadow-[var(--shadow-icon)] backdrop-blur-md",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(app.icon, {
									className: "size-5",
									strokeWidth: 1.6
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "line-clamp-2 text-center text-xs font-medium leading-tight drop-shadow-[0_1px_2px_rgb(0_0_0/0.8)]",
								children: app.title
							})]
						}, app.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsageWidget, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						"data-workarea": true,
						className: "pointer-events-none absolute inset-0 overflow-hidden lg:right-[19.5rem]",
						children: windows.map((win) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WindowFrame, { win }, win.id))
					})
				]
			}),
			startOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-label": "Dismiss Start",
				className: "absolute inset-0 z-30 cursor-default",
				onClick: () => setStart(false)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StartMenu, {})] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Taskbar, { now }),
			asleep ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "absolute inset-0 z-50 flex flex-col items-center justify-end bg-scrim/55 pb-24 text-center text-on-photo backdrop-blur-[2px]",
				onClick: () => setAsleep(false),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-mono text-6xl tabular tracking-tight drop-shadow-[0_2px_12px_rgb(0_0_0/0.6)]",
					children: now.toLocaleTimeString(void 0, {
						hour: "numeric",
						minute: "2-digit"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 text-sm text-on-photo/80",
					children: "Click to wake Helix"
				})]
			}) : null
		]
	});
}
/** Pinned to the desktop: token share across all three provider families. */
function UsageWidget() {
	const rows = usageByFamily(useDesk((s) => s.usage));
	const calls = rows.reduce((a, r) => a + r.calls, 0);
	const spend = rows.reduce((a, r) => a + r.costUsd, 0);
	const unpriced = rows.reduce((a, r) => a + r.unpricedCalls, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Provider usage",
		className: "absolute top-3 right-3 z-10 hidden w-72 rounded-md bg-mica/85 p-3 text-ink shadow-[var(--shadow-window)] backdrop-blur-md lg:block",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-2 flex items-baseline justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-medium",
					children: "Provider usage"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-faint",
					children: "tokens, this device"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsageDonut, { compact: true }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 font-mono text-xs tabular text-muted",
				children: [
					calls,
					" calls · ",
					calls === unpriced ? "spend —" : `${fmtUsd(spend)}${unpriced ? "+" : ""}`
				]
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Desktop, {});
}
//#endregion
export { Home as component };
