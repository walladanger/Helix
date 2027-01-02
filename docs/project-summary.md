---
title: Helix — Project Summary
date: 2027-01-02
version: 1.0
audience: Engineering Team, Architects, Stakeholders
---

# Executive Summary

Helix is a Windows-style desktop experience, built as a web app, for measuring how large language models behave in production: how fast they answer (TTFT, TPOT, tokens/sec), how much memory and hardware they need (KV cache, VRAM, SM utilization), how good their answers are (MMLU, GSM8K, HumanEval, RAG slices), and what they cost in dollars, watts, and carbon. The app runs entirely in the browser on top of TanStack Start and React 19, proxies live probes through a single server route to any configured provider — xAI, OpenAI, Anthropic, Gemini, or any OpenAI-compatible endpoint (OpenRouter, Groq, Ollama, vLLM, LM Studio) — and keeps all user state in localStorage via zustand persistence. It presents seven windows on a virtual desktop: a Dashboard landing page, Telemetry, Bench Lab, Eval Suite, Hardware, Cost Ledger, and Settings, plus a Recycle Bin. The visual language, "Helix Aurora," layers a cyan-to-violet-to-pink brand ramp over the mica surfaces via design tokens in `src/styles.css` (aurora gradients, glow shadows, gradient text), alongside the built-in Light/Dark theme system (`src/lib/theme.ts`, `use-theme-sync.ts`). The deployment target is Vercel, with CI in GitHub Actions.

# Architecture Overview

![High-Level Architecture](diagrams/high-level-architecture.drawio.png)

Helix follows a client-heavy architecture. The browser hosts the entire desktop shell (wallpaper, taskbar, window manager, start menu) and all application logic. The main server surface is `POST /api/bench` in `src/routes/api/bench.ts`: it reads provider API keys from server environment variables via the server-only registry (`src/lib/llm/registry.ts`), routes each request to its family adapter (`openai-compatible.ts`, `anthropic.ts`, `gemini.ts`), and streams chat completions back to the client as SSE. The provider catalog (`src/lib/providers.ts`) is pure browser-safe data naming env vars, never their values. Hardware telemetry is sampled client-side from host browser APIs (WebGPU adapter info, `performance.memory`, `navigator.hardwareConcurrency`) by `src/lib/host-metrics.ts`. Settings, the last 40 benchmark runs, and quality scores persist to localStorage under the `helix-desk-v1` zustand key.

**Key decision:** no database is required for the core product. Auth scaffolding (Better Auth, Postgres, PGLite dialect) exists under `src/lib/auth/` and `migrations/` for the Grok platform gate but is not required for local operation.

# Processing Pipeline

![Processing Pipeline](diagrams/processing-pipeline.drawio.png)

A probe flows through seven steps:

1. **User action** — the Quick probe button in Telemetry (`src/components/apps/Telemetry.tsx`) or a custom prompt in Bench Lab (`Bench.tsx`) starts a run.
2. **Client runner** — `runBench()` in `src/lib/llm/client-bench.ts` POSTs the prompt to `/api/bench` and consumes the response stream.
3. **Server validation** — the route enforces a 1–4000 character prompt and clamps `maxTokens` to 16–256.
4. **Provider call** — `streamChat()` in `src/lib/llm/registry.ts` dispatches to the provider family's adapter (one OpenAI-compatible adapter covers xAI, OpenAI, OpenRouter, Groq, and custom endpoints; Anthropic and Gemini use their native APIs) and normalises responses into `ChatEvent`s.
5. **Measurement** — the server timestamps the first token (TTFT), records inter-token gaps (TPOT), derives output and prompt tokens/sec, parses usage via `src/lib/llm/usage.ts` (falling back to word-count heuristics), and computes cost from the model price table (`src/lib/models.ts`). It re-emits `start`, `token`, `done`, and `error` events as its own SSE stream.
6. **State** — `pushRun(metrics)` stores the run in the zustand history (capped at 40) and posts a taskbar notice.
7. **Presentation** — Telemetry charts (recharts), the Cost Ledger, and the tray flyout readout all consume the same history; the store persists it to localStorage.

# Core Components

![Component Relationships](diagrams/component-relationships.drawio.png)

## Desktop shell (`src/components/desktop/`)

| Component | Responsibility |
|---|---|
| `Desktop.tsx` | Wallpaper, desktop icons, wake/lock overlay, host-metrics sampling loop (2 s) |
| `Window.tsx` | Movable, resizable window frames with minimize/maximize/close caption buttons and z-order focus |
| `Taskbar.tsx` | Centered floating taskbar, app pins, live t/s readout, clock and tray flyouts |
| `StartMenu.tsx` | Searchable start menu |
| `HelixMark.tsx` | Brand mark (rounded square with helix waves) used on the Start button |
| `apps-meta.ts` | The `APPS` registry mapping each `AppId` to a title, icon, and React view |

## Apps (`src/components/apps/`)

| App | What it does |
|---|---|
| Dashboard | Landing page: aurora hero header, avg speed/TTFT/token/cost tiles, throughput chart, quality snapshot, host metrics, app launchers |
| Telemetry | Live tiles for TTFT, output t/s, TPOT, prompt t/s; latency chart across runs; memory and quality summaries |
| Bench Lab | Streaming probe with a custom prompt and live token output |
| Eval Suite | Runs MMLU, GSM8K, HumanEval-style code, and RAG slices; scores and stores `QualityScores` |
| Hardware | KV cache size, peak VRAM estimate, page fragmentation, SM efficiency, GPU profiles |
| Cost Ledger | Dollars, energy (kWh), and carbon per run using TDP-based energy estimates |
| Settings | Model (Grok 4.5/4.7), GPU profile, kWh price, carbon intensity; Recycle Bin clears history |

## Domain libraries (`src/lib/`)

| Module | Responsibility |
|---|---|
| `store.ts` | Zustand store: window manager state, settings, history, live-stream state, persisted subset |
| `models.ts` | Model price table (`MODELS`), GPU profiles (`GPU_PROFILES`), estimated serving architecture (`SERVING_ARCH`) |
| `hardware.ts` | Pure functions: `kvCacheBytes`, `peakVramBytes`, `kvFragmentation`, `smEfficiency`, `energyKwh`, `carbonG` |
| `evals.ts` | Eval item banks and RAG corpus plus scoring helpers (`retrieveDocs`, `contextPrecision`, `faithfulness`, `answerRelevance`) |
| `host-metrics.ts` | `sampleHost()` — WebGPU adapter name, JS heap, cores, device memory |
| `providers.ts` | Browser-safe provider catalog: ids, families, env var names (never values) |
| `llm/registry.ts` | Server-only registry — reads keys from env, dispatches to family adapters |
| `llm/chat.ts` | `ChatRequest`/`ChatEvent`/`ProviderError` shared contract |
| `llm/openai-compatible.ts`, `llm/anthropic.ts`, `llm/gemini.ts` | Family adapters streaming normalised events |
| `llm/usage.ts`, `llm/sse.ts` | Usage parsing and SSE helpers |
| `llm/eval-scoring.ts` | Testable eval scoring helpers |
| `llm/client-bench.ts` | `runBench()` — client-side stream consumer that produces `BenchMetrics` |
| `llm/eval.ts` | Server-fn eval runner used by the Eval Suite |
| `runtimes/` | Local runtime catalog and probe scaffolding (llama.cpp packaging, desktop launch) |
| `theme.ts`, `use-theme-sync.ts` | Light/Dark resolution, boot script, theme-color sync |

# API Contracts

## `POST /api/bench`

Request JSON:

| Field | Type | Constraint |
|---|---|---|
| `prompt` | string | 1–4000 characters after trim |
| `maxTokens` | number | clamped to 16–256, default 96 |
| `provider` | string | must be a known `ProviderId`, else the default model's provider |
| `model` | string | must be a known model id for the provider, else the default model |

Response: `text/event-stream` of JSON `data:` events.

| Event | Payload |
|---|---|
| `start` | `model`, `t0` |
| `token` | `text`, `t` (ms since start) |
| `done` | `metrics`: model, ttftMs, tpotMs, outputTps, promptTps, totalMs, promptTokens, completionTokens, cachedTokens, cacheHitPct, costUsd, entropyBpc, outputText, promptChars |
| `error` | `error` message |

Errors: 400 on invalid JSON or prompt length; provider errors surface their own status (e.g. 401 for a rejected key) or 502 on upstream failure.

## `BenchMetrics` (client type, `src/lib/types.ts`)

The `done` event payload plus `id` (UUID) and `at` (timestamp). The store keeps the newest 40 runs.

# Infrastructure & Deployment

- **Dev:** `npm run dev` serves Vite on `0.0.0.0:8080` via `scripts/with-app-env.mjs`, which injects `.grok/app-env.json`.
- **Build:** `npm run build` runs Vite build then `npm run db:migrate` (auth migrations, optional at runtime).
- **Deploy target:** Vercel (`.vercel/` config present). The platform injects environment; never commit `.env`.
- **CI:** GitHub Actions workflows in `.github/workflows/` — `webpack.yml` (desktop build) and `desktop-installer.yml` (Windows installer packaging).
- **Secrets:** provider API keys (`XAI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `CUSTOM_OPENAI_API_KEY`) are read only inside `src/lib/llm/registry.ts` on the server; the UI only learns whether each provider is configured.

# Extension Patterns

**Add a new desktop app:**

1. Extend `AppId` in `src/lib/types.ts`.
2. Add a window default and `APP_TITLE` entry in `src/lib/store.ts`.
3. Create `src/components/apps/YourApp.tsx` following the `Telemetry.tsx` layout (Tiles, Sections, Note from `shared.tsx`).
4. Register it in the `APPS` array in `src/components/desktop/apps-meta.ts` with `pin`/`desktop` flags.

**Add a GPU profile:** append to `GPU_PROFILES` in `src/lib/models.ts`; Hardware and Cost apps pick it up automatically.

**Add an eval item:** append to the relevant bank in `src/lib/evals.ts` (`MMLU_ITEMS`, `GSM_ITEMS`, `CODE_ITEMS`, `RAG_DOCS`).

# Rules & Anti-Patterns

- Keep provider API keys server-side only; never reference them in client code or commit them. The browser-safe catalog (`providers.ts`) may name env vars but never values.
- All LLM access goes through `src/lib/llm/registry.ts` and its family adapters; do not call provider APIs elsewhere.
- Hardware and energy numbers are estimates from `SERVING_ARCH` and TDP — label them as estimates in UI copy.
- Window state (position, z-order) is ephemeral; only settings, history, and quality persist (`partialize` in `store.ts`).
- Do not strip or hide platform branding injectors (`grokPwaPlugin`, `PreviewHostBridge`) — these are platform chrome.

# Dependencies

| Category | Packages |
|---|---|
| Framework | @tanstack/react-start, @tanstack/react-router, react 19, vite 8 |
| UI | tailwindcss 4, 15+ @radix-ui/* primitives, lucide-react, recharts, sonner, cmdk, vaul |
| State | zustand 5 (persist middleware), @tanstack/react-query |
| Data/validation | zod 4, kysely, pg, @electric-sql/pglite |
| Auth (platform gate) | better-auth, jose |
| Tooling | typescript 5.7, eslint 9, prettier, playwright, vitest-free `node --test` suites |

# Code Structure

```text
Helix/
├── .github/workflows/        # CI: webpack.yml, desktop-installer.yml
├── .grok/                    # App Builder platform config and skills
├── docs/                     # This documentation + diagrams
├── migrations/               # Auth migrations (platform gate)
├── public/                   # Wallpaper, favicon, icons
├── scripts/                  # with-app-env, migrate, preview helpers, tests
├── src/
│   ├── components/
│   │   ├── apps/             # Dashboard, Telemetry, Bench, EvalSuite, Hardware, Cost, Settings, shared
│   │   ├── desktop/          # Desktop, Window, Taskbar, StartMenu, HelixMark, apps-meta
│   │   └── ui/               # Button and primitives
│   ├── lib/
│   │   ├── llm/              # registry.ts, chat.ts, adapters, usage.ts, client-bench.ts, eval.ts
│   │   ├── providers.ts      # provider catalog (browser-safe)
│   │   ├── runtimes/         # local runtime catalog + probe scaffolding
│   │   ├── auth/             # Better Auth gate integration
│   │   ├── app-data/         # Connector readiness helpers
│   │   ├── multiplayer/      # P2P room scaffolding
│   │   ├── store.ts          # zustand desktop store
│   │   ├── models.ts         # models, GPUs, serving arch
│   │   ├── hardware.ts       # KV/VRAM/energy math
│   │   ├── evals.ts          # eval banks + scoring
│   │   └── host-metrics.ts   # browser telemetry sampling
│   ├── routes/
│   │   ├── __root.tsx        # document shell
│   │   ├── index.tsx         # mounts <Desktop />
│   │   └── api/bench.ts      # SSE bench endpoint
│   └── styles.css            # theme tokens (Tailwind v4 @theme)
├── AGENTS.md                 # platform workspace rules
└── vite.config.ts            # build + PWA plugin
```