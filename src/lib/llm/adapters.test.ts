import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { ProviderError, upstreamMessage, type ChatEvent, type ChatRequest } from "./chat.ts";
import { streamOpenAiCompatible, listOpenAiCompatibleModels } from "./openai-compatible.ts";
import { GEMINI_THINKING_HEADROOM, geminiBody, listGeminiModels, streamGemini } from "./gemini.ts";
import { anthropicParams, streamAnthropic, THINKING_HEADROOM } from "./anthropic.ts";
import { collect, headerOf, jsonResponse, sseResponse, stubFetch } from "./test-helpers.ts";

let restore: (() => void) | null = null;
afterEach(() => {
  restore?.();
  restore = null;
});

function req(over: Partial<ChatRequest> = {}): ChatRequest {
  return { provider: "openai", model: "m-1", system: "sys", prompt: "hi", maxTokens: 64, ...over };
}

const OPENAI_CFG = {
  name: "OpenAI",
  baseUrl: "https://api.example.test/v1/",
  apiKey: "sk-test",
  maxTokensField: "max_completion_tokens" as const,
};

describe("upstreamMessage", () => {
  it("prefers the API's message and masks credential-shaped runs", () => {
    const msg = upstreamMessage(
      "xAI",
      401,
      JSON.stringify({ error: { message: "Bad key xai-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" } }),
    );
    assert.equal(msg, "xAI error 401: Bad key …");
  });

  it("falls back to raw text and caps the length", () => {
    const msg = upstreamMessage("Groq", 500, "x ".repeat(200));
    assert.ok(msg.startsWith("Groq error 500: x x"));
    assert.ok(msg.length <= "Groq error 500: ".length + 180);
  });
});

describe("streamOpenAiCompatible", () => {
  it("posts a streaming chat request and normalizes the events", async () => {
    const stub = stubFetch(() =>
      sseResponse([
        { model: "served-1", choices: [{ delta: { content: "Hel" } }] },
        { model: "served-1", choices: [{ delta: { content: "lo" }, finish_reason: "stop" }] },
        {
          model: "served-1",
          choices: [],
          usage: { prompt_tokens: 9, completion_tokens: 2, cost_in_usd_ticks: 50_000_000 },
        },
      ]),
    );
    restore = stub.restore;
    const events = await collect(streamOpenAiCompatible(OPENAI_CFG, req()));

    assert.equal(stub.calls.length, 1);
    assert.equal(stub.calls[0].url, "https://api.example.test/v1/chat/completions");
    assert.equal(headerOf(stub.calls[0].init, "authorization"), "Bearer sk-test");
    const body = JSON.parse(String(stub.calls[0].init.body));
    assert.equal(body.model, "m-1");
    assert.equal(body.max_completion_tokens, 64);
    assert.equal(body.max_tokens, undefined);
    assert.equal(body.stream, true);
    assert.deepEqual(body.stream_options, { include_usage: true });
    assert.deepEqual(body.messages, [
      { role: "system", content: "sys" },
      { role: "user", content: "hi" },
    ]);

    assert.deepEqual(events, [
      { type: "start", model: "served-1" },
      { type: "text", text: "Hel" },
      { type: "text", text: "lo" },
      {
        type: "end",
        stopReason: "stop",
        usage: {
          inputTokens: 9,
          outputTokens: 2,
          cachedTokens: 0,
          reasoningTokens: 0,
          reportedCostUsd: 0.005,
        },
      },
    ]);
  });

  it("sends no Authorization header when the endpoint has no key", async () => {
    const stub = stubFetch(() => sseResponse([{ choices: [{ delta: { content: "ok" } }] }]));
    restore = stub.restore;
    await collect(
      streamOpenAiCompatible({ ...OPENAI_CFG, apiKey: null, maxTokensField: "max_tokens" }, req()),
    );
    assert.equal(headerOf(stub.calls[0].init, "authorization"), null);
    assert.equal(JSON.parse(String(stub.calls[0].init.body)).max_tokens, 64);
  });

  it("starts with the requested model when the stream is empty", async () => {
    restore = stubFetch(() => sseResponse([])).restore;
    const events = await collect(streamOpenAiCompatible(OPENAI_CFG, req()));
    assert.deepEqual(events[0], { type: "start", model: "m-1" });
    assert.equal(events.at(-1)?.type, "end");
  });

  it("maps HTTP errors to ProviderError, keeping 404", async () => {
    restore = stubFetch(() => jsonResponse({ error: { message: "no such model" } }, 404)).restore;
    await assert.rejects(collect(streamOpenAiCompatible(OPENAI_CFG, req())), (err: unknown) => {
      assert.ok(err instanceof ProviderError);
      assert.equal(err.status, 404);
      assert.equal(err.message, "OpenAI error 404: no such model");
      return true;
    });
    restore();
    restore = stubFetch(() => jsonResponse({ error: "overloaded" }, 503)).restore;
    await assert.rejects(collect(streamOpenAiCompatible(OPENAI_CFG, req())), (err: unknown) => {
      assert.ok(err instanceof ProviderError);
      assert.equal(err.status, 502);
      return true;
    });
  });

  it("reports an unreachable endpoint without leaking the URL", async () => {
    restore = stubFetch(() => {
      throw new TypeError("fetch failed");
    }).restore;
    await assert.rejects(collect(streamOpenAiCompatible(OPENAI_CFG, req())), (err: unknown) => {
      assert.ok(err instanceof ProviderError);
      assert.match(err.message, /Could not reach OpenAI/);
      assert.doesNotMatch(err.message, /example\.test/);
      return true;
    });
  });

  it("lists model ids from /models", async () => {
    const stub = stubFetch(() => jsonResponse({ data: [{ id: "a" }, { id: 3 }, { id: "b" }] }));
    restore = stub.restore;
    assert.deepEqual(await listOpenAiCompatibleModels(OPENAI_CFG), ["a", "b"]);
    assert.equal(stub.calls[0].url, "https://api.example.test/v1/models");
  });
});

describe("geminiBody", () => {
  it("adds thinking headroom and a low thinking level on Gemini 3", () => {
    const body = geminiBody(req({ provider: "gemini", model: "models/gemini-3.8-flash" }));
    assert.equal(body.generationConfig.maxOutputTokens, 64 + GEMINI_THINKING_HEADROOM);
    assert.deepEqual(body.generationConfig.thinkingConfig, { thinkingLevel: "low" });
    assert.deepEqual(body.system_instruction, { parts: [{ text: "sys" }] });
    assert.deepEqual(body.contents, [{ role: "user", parts: [{ text: "hi" }] }]);
  });

  it("adds headroom but no thinking level on Gemini 2.5", () => {
    const body = geminiBody(req({ provider: "gemini", model: "gemini-2.5-flash" }));
    assert.equal(body.generationConfig.maxOutputTokens, 64 + GEMINI_THINKING_HEADROOM);
    assert.equal("thinkingConfig" in body.generationConfig, false);
  });

  it("leaves non-thinking models alone", () => {
    const body = geminiBody(req({ provider: "gemini", model: "gemini-2.0-flash" }));
    assert.equal(body.generationConfig.maxOutputTokens, 64);
  });
});

describe("streamGemini", () => {
  it("streams answer text, skips thoughts and reads usage", async () => {
    const stub = stubFetch(() =>
      sseResponse([
        {
          modelVersion: "gemini-3.8-flash-001",
          candidates: [{ content: { parts: [{ text: "thinking…", thought: true }] } }],
        },
        { candidates: [{ content: { parts: [{ text: "Answer" }] } }] },
        {
          candidates: [{ content: { parts: [{ text: "." }] }, finishReason: "STOP" }],
          usageMetadata: { promptTokenCount: 5, candidatesTokenCount: 2, thoughtsTokenCount: 7 },
        },
      ]),
    );
    restore = stub.restore;
    const events = await collect(
      streamGemini("g-key", req({ provider: "gemini", model: "models/gemini-3.8-flash" })),
    );

    assert.equal(
      stub.calls[0].url,
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:streamGenerateContent?alt=sse",
    );
    assert.equal(headerOf(stub.calls[0].init, "x-goog-api-key"), "g-key");
    assert.deepEqual(events, [
      { type: "start", model: "gemini-3.8-flash-001" },
      { type: "text", text: "Answer" },
      { type: "text", text: "." },
      {
        type: "end",
        stopReason: "STOP",
        usage: {
          inputTokens: 5,
          outputTokens: 9,
          cachedTokens: 0,
          reasoningTokens: 7,
          reportedCostUsd: null,
        },
      },
    ]);
  });

  it("turns a safety block with no text into a 422", async () => {
    restore = stubFetch(() =>
      sseResponse([
        { candidates: [{ finishReason: "SAFETY" }], usageMetadata: { promptTokenCount: 3 } },
      ]),
    ).restore;
    await assert.rejects(
      collect(streamGemini("k", req({ model: "gemini-3.8-flash" }))),
      (err: unknown) => {
        assert.ok(err instanceof ProviderError);
        assert.equal(err.status, 422);
        assert.match(err.message, /declined.*SAFETY/);
        return true;
      },
    );
  });

  it("explains a budget spent on thinking", async () => {
    restore = stubFetch(() =>
      sseResponse([{ candidates: [{ finishReason: "MAX_TOKENS" }] }]),
    ).restore;
    await assert.rejects(
      collect(streamGemini("k", req({ model: "gemini-3.8-flash" }))),
      /whole token budget/,
    );
  });

  it("lists only models that support generateContent", async () => {
    restore = stubFetch(() =>
      jsonResponse({
        models: [
          { name: "models/gemini-3.8-flash", supportedGenerationMethods: ["generateContent"] },
          { name: "models/text-embedding-9", supportedGenerationMethods: ["embedContent"] },
        ],
      }),
    ).restore;
    assert.deepEqual(await listGeminiModels("k"), ["gemini-3.8-flash"]);
  });
});

describe("anthropicParams", () => {
  it("runs current Opus at low effort with headroom and server-side fallbacks", () => {
    const p = anthropicParams(req({ provider: "anthropic", model: "claude-opus-5-5" }));
    assert.equal(p.max_tokens, 64 + THINKING_HEADROOM);
    assert.deepEqual(p.output_config, { effort: "low" });
    assert.deepEqual(p.betas, ["server-side-fallback-2026-07-01"]);
    assert.equal(p.fallbacks, "default");
    assert.deepEqual(p.messages, [{ role: "user", content: "hi" }]);
    assert.equal(p.system, "sys");
  });

  it("enables fallbacks on Sonnet 5.5 but not on Haiku", () => {
    assert.equal(anthropicParams(req({ model: "claude-sonnet-5-5" })).fallbacks, "default");
    const haiku = anthropicParams(req({ model: "claude-haiku-5-5" }));
    assert.equal("fallbacks" in haiku, false);
    assert.deepEqual(haiku.output_config, { effort: "low" });
  });

  it("leaves older models as they were", () => {
    const p = anthropicParams(req({ model: "claude-3-7-sonnet-latest" }));
    assert.equal(p.max_tokens, 64);
    assert.equal("output_config" in p, false);
    assert.equal("betas" in p, false);
  });
});

function anthropicStream(opts: {
  stopReason: string;
  text?: string[];
  fallback?: boolean;
  category?: string;
}) {
  const events: unknown[] = [
    {
      type: "message_start",
      message: {
        id: "msg_1",
        type: "message",
        role: "assistant",
        model: "claude-opus-5-5",
        content: [],
        stop_reason: null,
        stop_sequence: null,
        stop_details: null,
        usage: {
          input_tokens: 12,
          output_tokens: 1,
          cache_read_input_tokens: 4,
          cache_creation_input_tokens: 0,
        },
      },
    },
  ];
  let index = 0;
  if (opts.fallback) {
    events.push({
      type: "content_block_start",
      index: index,
      content_block: {
        type: "fallback",
        from: { model: "claude-opus-5-5" },
        to: { model: "claude-opus-4-8" },
      },
    });
    events.push({ type: "content_block_stop", index: index });
    index += 1;
  }
  if (opts.text?.length) {
    events.push({ type: "content_block_start", index, content_block: { type: "text", text: "" } });
    for (const t of opts.text) {
      events.push({ type: "content_block_delta", index, delta: { type: "text_delta", text: t } });
    }
    events.push({ type: "content_block_stop", index });
  }
  events.push({
    type: "message_delta",
    delta: {
      stop_reason: opts.stopReason,
      stop_sequence: null,
      stop_details: opts.category
        ? { type: "refusal", category: opts.category, explanation: null }
        : null,
    },
    usage: { output_tokens: 30 },
  });
  events.push({ type: "message_stop" });
  return sseResponse(events, { named: true });
}

describe("streamAnthropic", () => {
  it("maps SDK stream events and reports fallbacks", async () => {
    const stub = stubFetch(() =>
      anthropicStream({ stopReason: "end_turn", text: ["Hi", " there"], fallback: true }),
    );
    restore = stub.restore;
    const events: ChatEvent[] = await collect(
      streamAnthropic("sk-ant-test", req({ provider: "anthropic", model: "claude-opus-5-5" })),
    );

    assert.match(stub.calls[0].url, /\/v1\/messages/);
    const auth =
      headerOf(stub.calls[0].init, "x-api-key") ?? headerOf(stub.calls[0].init, "authorization");
    assert.match(auth ?? "", /sk-ant-test/);
    assert.match(
      headerOf(stub.calls[0].init, "anthropic-beta") ?? "",
      /server-side-fallback-2026-07-01/,
    );
    const body = JSON.parse(String(stub.calls[0].init.body));
    assert.equal(body.fallbacks, "default");
    assert.equal(body.stream, true);

    assert.deepEqual(events.slice(0, 4), [
      { type: "start", model: "claude-opus-5-5" },
      { type: "fallback", from: "claude-opus-5-5", to: "claude-opus-4-8" },
      { type: "text", text: "Hi" },
      { type: "text", text: " there" },
    ]);
    const end = events.at(-1);
    assert.equal(end?.type, "end");
    if (end?.type === "end") {
      assert.equal(end.stopReason, "end_turn");
      assert.equal(end.usage.inputTokens, 16);
      assert.equal(end.usage.cachedTokens, 4);
      assert.equal(end.usage.outputTokens, 30);
    }
  });

  it("turns a refusal into a 422 that names the category", async () => {
    restore = stubFetch(() =>
      anthropicStream({ stopReason: "refusal", category: "cyber" }),
    ).restore;
    await assert.rejects(
      collect(streamAnthropic("k", req({ provider: "anthropic", model: "claude-opus-5-5" }))),
      (err: unknown) => {
        assert.ok(err instanceof ProviderError);
        assert.equal(err.status, 422);
        assert.equal(err.message, "The model declined this prompt (cyber).");
        return true;
      },
    );
  });

  it("explains a budget spent before any text", async () => {
    restore = stubFetch(() => anthropicStream({ stopReason: "max_tokens" })).restore;
    await assert.rejects(
      collect(streamAnthropic("k", req({ provider: "anthropic", model: "claude-opus-5-5" }))),
      /whole token budget/,
    );
  });

  it("maps a rejected key to a 401 without echoing it", async () => {
    restore = stubFetch(() =>
      jsonResponse(
        { type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } },
        401,
      ),
    ).restore;
    await assert.rejects(
      collect(
        streamAnthropic("sk-ant-secret", req({ provider: "anthropic", model: "claude-opus-5-5" })),
      ),
      (err: unknown) => {
        assert.ok(err instanceof ProviderError);
        assert.equal(err.status, 401);
        assert.doesNotMatch(err.message, /sk-ant-secret/);
        return true;
      },
    );
  });
});
