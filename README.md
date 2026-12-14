# Helix

Windows-style desktop for measuring LLM speed, hardware, quality, and cost.

![CI](https://img.shields.io/github/actions/workflow/status/walladanger/Helix/webpack.yml?branch=main&label=CI)

![Helix desktop](screenshots/qa-home.png)

## Features

- **Telemetry** — live Quick Probe for TTFT, TPOT, and tokens/sec
- **Hardware** — KV cache, VRAM estimates, fragmentation, GPU/CPU
- **Bench Lab** — streaming latency and throughput runs
- **Eval Suite** — MMLU / GSM8K / HumanEval / RAG slices
- **Cost Ledger** — energy and API cost per token
- **Provider usage** — a donut on the desktop and in the tray that always shows calls, tokens and spend for the three API families
- **Any provider** — OpenAI-compatible hosts (xAI, OpenAI, OpenRouter, Groq or your own endpoint such as Ollama, vLLM or LM Studio), Anthropic and Gemini
- **Light and dark** — follows the system, or pick Light or Dark in Settings

## Architecture

```mermaid
flowchart TD
    App[src/routes] --> Desktop[src/components/desktop]
    Desktop --> Apps[src/components/apps]
    Apps --> Bench[Bench.tsx]
    Apps --> Cost[Cost.tsx]
    Apps --> Eval[EvalSuite.tsx]
    Apps --> Hardware[Hardware.tsx]
    Apps --> Telemetry[Telemetry.tsx]
    Apps --> LLM[src/lib/llm]
    LLM --> Registry[registry.ts]
    Registry --> OAI[openai-compatible.ts]
    Registry --> ANT[anthropic.ts]
    Registry --> GEM[gemini.ts]
    OAI --> OAIAPI[(xAI · OpenAI · OpenRouter · Groq · custom endpoint)]
    ANT --> ANTAPI[(Anthropic Messages API)]
    GEM --> GEMAPI[(Gemini API)]
```
The architecture uses a central TanStack Router setup in `src/routes` which hosts the main desktop environment component from `src/components/desktop`. Within the desktop interface, individual windowed applications like `Bench.tsx`, `Hardware.tsx`, and `Telemetry.tsx` live in `src/components/apps`. These components interact with background services and external endpoints via shared functionality in `src/lib/llm`.

`src/lib/llm/registry.ts` runs on the server only. It reads API keys from server environment variables and sends each request to its family's adapter, which turns the provider's stream into one event shape (`start`, `text`, `fallback`, `end`). The browser only ever learns whether a provider is set up, never a key.

The design tokens and components are also packaged on their own, ready to split into separate repositories: `packages/helix-css` (tokens in Dark and Light, plus framework-free `hx-` classes) and `packages/helix-react` (React components on those classes, including `ProviderBadge`, `ModelPicker`, `UsageDonut` and `ThemeSwitch`). The app itself still styles with Tailwind; the packages mirror it rather than drive it. `npm run typecheck` and `npm test` cover the React package too. Both packages are MIT-licensed. The design guidelines (voice, colour, type, provider and chart rules, and notes and previews for each component) are in [`docs/design-system`](docs/design-system/README.md).

## Quick start

Requires Node.js 22. Run the application or test it locally using standard npm commands:

```bash
npm install
npm run dev
npm run build
npm test
npm run typecheck
npm run lint
```

## Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `XAI_API_KEY` | xAI key (OpenAI-compatible, `api.x.ai`). | _None_ |
| `OPENAI_API_KEY` | OpenAI key (`api.openai.com`). | _None_ |
| `OPENROUTER_API_KEY` | OpenRouter key (`openrouter.ai`). | _None_ |
| `GROQ_API_KEY` | Groq key (`api.groq.com`). | _None_ |
| `CUSTOM_OPENAI_BASE_URL` | Base URL of your own OpenAI-compatible server, e.g. `http://localhost:11434/v1` for Ollama. Setting it turns the custom endpoint on. | _None_ |
| `CUSTOM_OPENAI_API_KEY` | Key for the custom endpoint, if it needs one. | _None_ |
| `CUSTOM_OPENAI_MODELS` | Comma-separated model ids to offer for the custom endpoint. | _None_ |
| `ANTHROPIC_API_KEY` | Anthropic key (native Messages API). | _None_ |
| `GEMINI_API_KEY` | Google Gemini key (native `generativelanguage.googleapis.com` API). | _None_ |
| `DATABASE_URL` | Optional Postgres connection string; when unset, local/preview builds use the PGLite fallback and npm run build skips migrations. | _None_ |
| `VITE_AUTH_ENABLED` | Feature flag to enable or disable authentication routes and flow. | `false` in .grok/app-env.json for local dev; auth is on if unset. Read by dev/build/preview via scripts/with-app-env.mjs. |

## Windows desktop installer

The Windows installer bundles Helix's existing Node server and opens it in a
frameless Tauri window. The server binds to `127.0.0.1` on an available port;
the window starts and stops it automatically. No development tools or visible
terminal are needed on the installed machine. The outer window has native
minimize, maximize, drag, and close controls; Helix's internal desktop remains
as it is.

Download the `Helix-Windows-Installer` artifact from the **Helix Windows
installer** GitHub Actions workflow. Building locally requires Node 22, Rust,
and the [Windows Tauri prerequisites](https://v2.tauri.app/start/prerequisites/):

```bash
npm ci
npm run desktop:installer
```

The NSIS installer is written under `src-tauri/target/release/bundle/nsis/`.
Every Windows installer build downloads and verifies pinned llama.cpp CPU and
CUDA 12.4 releases and includes both `llama-server.exe` builds and the CUDA
libraries. There is no separate llama.cpp download step. Model weights are not
bundled. In desktop Settings, enter the absolute path to an existing `.gguf`
file and select **Launch bundled llama.cpp**. Automatic mode uses CUDA if an
NVIDIA GPU is detected, otherwise the CPU build; you can select either backend
manually. The server binds to `127.0.0.1:8080` and stops when Helix exits.
CUDA mode splits layers across available NVIDIA GPUs, including dual RTX 3090
systems, if the installed drivers and model support it.

Helix includes an LM Studio local API connection, but LM Studio itself must be
installed and its server started separately. The OpenAI and Anthropic
connections include request adapters and check whether `OPENAI_API_KEY` and
`ANTHROPIC_API_KEY` are set in Helix's desktop environment; checking their
status sends no inference requests. Bench Lab uses the provider integrations
described above. All remaining
catalogued runtimes have official installation links, not automatic installers
or verified integrations. See [`docs/architecture/runtime-coverage.md`](docs/architecture/runtime-coverage.md)
for their current support state and [`docs/agent-connection-plan.md`](docs/agent-connection-plan.md)
for the separate local agent telemetry plan.
### Notes on providers

- Every key is a server environment variable. Settings shows which providers are ready; it never shows or accepts a key.
- Prices come from the built-in catalog where Helix knows them. For any other model, set your own input, output and cached rates per 1M tokens in Settings; until then cost reads "pricing not set" rather than a guess. xAI and OpenRouter report billed cost themselves, and Helix uses that when it is present.
- Claude models that support it run with server-side refusal fallbacks (`fallbacks: "default"`). When a request is handed to another model, the result names the model that actually answered.
- Claude and Gemini models that think by default run probes at low effort or a low thinking level, with 1,024 tokens of headroom, so the visible answer is not cut short.

## Screenshots

![Telemetry Probe](screenshots/qa-probe.png)
![Hardware Metrics](screenshots/qa-hardware.png)

## Roadmap

- See issues.

## License & credits

The app is unlicensed. The packages in `packages/helix-css` and `packages/helix-react` are MIT-licensed; see the `LICENSE` file in each.
