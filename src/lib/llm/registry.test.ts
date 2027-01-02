import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { ProviderError } from "./chat.ts";
import {
  completeChat,
  isConfigured,
  listModels,
  providerStatuses,
  streamChat,
} from "./registry.ts";
import { collect, headerOf, jsonResponse, sseResponse, stubFetch } from "./test-helpers.ts";

let restore: (() => void) | null = null;
afterEach(() => {
  restore?.();
  restore = null;
});

const SECRET = "xai-SECRETSECRETSECRETSECRETSECRET";

describe("providerStatuses", () => {
  it("reports every provider with booleans only, never key values", () => {
    const env = {
      XAI_API_KEY: SECRET,
      ANTHROPIC_API_KEY: "sk-ant-also-secret",
      CUSTOM_OPENAI_MODELS: " llama3 , qwen2 ,,",
    };
    const statuses = providerStatuses(env);
    assert.deepEqual(
      statuses.map((s) => s.id),
      ["xai", "openai", "openrouter", "groq", "custom", "anthropic", "gemini"],
    );
    const byId = Object.fromEntries(statuses.map((s) => [s.id, s]));
    assert.equal(byId.xai.configured, true);
    assert.equal(byId.anthropic.configured, true);
    assert.equal(byId.openai.configured, false);
    assert.equal(byId.gemini.configured, false);
    assert.deepEqual(byId.custom.envModels, ["llama3", "qwen2"]);
    const json = JSON.stringify(statuses);
    assert.doesNotMatch(json, /SECRET|also-secret/);
    for (const s of statuses)
      assert.deepEqual(Object.keys(s).sort(), ["configured", "envModels", "id"]);
  });

  it("treats a blank key as missing", () => {
    assert.equal(isConfigured("openai", { OPENAI_API_KEY: "   " }), false);
  });

  it("needs a base URL for the custom endpoint, but no key", () => {
    assert.equal(isConfigured("custom", { CUSTOM_OPENAI_API_KEY: "k" }), false);
    assert.equal(
      isConfigured("custom", { CUSTOM_OPENAI_BASE_URL: "http://localhost:11434/v1" }),
      true,
    );
  });

  it("caps the custom model list at 50", () => {
    const many = Array.from({ length: 80 }, (_, i) => `m${i}`).join(",");
    const custom = providerStatuses({ CUSTOM_OPENAI_MODELS: many }).find((s) => s.id === "custom");
    assert.equal(custom?.envModels.length, 50);
  });
});

describe("streamChat", () => {
  it("refuses an unconfigured provider with a 503 naming the env var", async () => {
    await assert.rejects(
      collect(
        streamChat({ provider: "groq", model: "x", system: "s", prompt: "p", maxTokens: 16 }, {}),
      ),
      (err: unknown) => {
        assert.ok(err instanceof ProviderError);
        assert.equal(err.status, 503);
        assert.equal(
          err.message,
          "Groq is not set up on this server. Add GROQ_API_KEY to the server environment.",
        );
        return true;
      },
    );
    await assert.rejects(
      collect(
        streamChat({ provider: "custom", model: "x", system: "s", prompt: "p", maxTokens: 16 }, {}),
      ),
      /Add CUSTOM_OPENAI_BASE_URL/,
    );
    await assert.rejects(
      collect(
        streamChat({ provider: "gemini", model: "x", system: "s", prompt: "p", maxTokens: 16 }, {}),
      ),
      /Add GEMINI_API_KEY/,
    );
  });

  it("routes OpenAI-compatible presets to their fixed base URL with the server key", async () => {
    const stub = stubFetch(() =>
      sseResponse([{ model: "grok-4.5", choices: [{ delta: { content: "ok" } }] }]),
    );
    restore = stub.restore;
    await collect(
      streamChat(
        { provider: "xai", model: "grok-4.5", system: "s", prompt: "p", maxTokens: 16 },
        { XAI_API_KEY: SECRET },
      ),
    );
    assert.equal(stub.calls[0].url, "https://api.x.ai/v1/chat/completions");
    assert.equal(headerOf(stub.calls[0].init, "authorization"), `Bearer ${SECRET}`);
  });

  it("routes the custom endpoint to the env base URL, keyless", async () => {
    const stub = stubFetch(() => sseResponse([{ choices: [{ delta: { content: "ok" } }] }]));
    restore = stub.restore;
    await collect(
      streamChat(
        { provider: "custom", model: "llama3", system: "s", prompt: "p", maxTokens: 16 },
        { CUSTOM_OPENAI_BASE_URL: "http://127.0.0.1:11434/v1" },
      ),
    );
    assert.equal(stub.calls[0].url, "http://127.0.0.1:11434/v1/chat/completions");
    assert.equal(headerOf(stub.calls[0].init, "authorization"), null);
  });

  it("routes Gemini to the native API", async () => {
    const stub = stubFetch(() =>
      sseResponse([{ candidates: [{ content: { parts: [{ text: "ok" }] } }] }]),
    );
    restore = stub.restore;
    await collect(
      streamChat(
        { provider: "gemini", model: "gemini-3.8-flash", system: "s", prompt: "p", maxTokens: 16 },
        { GEMINI_API_KEY: "g" },
      ),
    );
    assert.match(
      stub.calls[0].url,
      /generativelanguage\.googleapis\.com\/v1beta\/models\/gemini-3\.8-flash:streamGenerateContent/,
    );
  });
});

describe("completeChat", () => {
  it("collects text, the served model and usage", async () => {
    restore = stubFetch(() =>
      sseResponse([
        { model: "served", choices: [{ delta: { content: "a" } }] },
        {
          model: "served",
          choices: [{ delta: { content: "b" } }],
          usage: { prompt_tokens: 3, completion_tokens: 2 },
        },
      ]),
    ).restore;
    const out = await completeChat(
      { provider: "openai", model: "asked", system: "s", prompt: "p", maxTokens: 16 },
      { OPENAI_API_KEY: "k" },
    );
    assert.equal(out.text, "ab");
    assert.equal(out.model, "served");
    assert.equal(out.fallbackFrom, null);
    assert.equal(out.usage.inputTokens, 3);
  });
});

describe("listModels", () => {
  it("dedupes and sorts what the provider returns", async () => {
    restore = stubFetch(() =>
      jsonResponse({ data: [{ id: "b" }, { id: "a" }, { id: "b" }] }),
    ).restore;
    assert.deepEqual(await listModels("openrouter", { OPENROUTER_API_KEY: "k" }), ["a", "b"]);
  });

  it("refuses when the provider is not set up", async () => {
    await assert.rejects(listModels("anthropic", {}), /Add ANTHROPIC_API_KEY/);
  });
});
