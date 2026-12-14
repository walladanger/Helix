import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { iterateSse } from "./sse.ts";

function sseResponse(chunks: string[]): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
  return new Response(stream);
}

async function collect(chunks: string[]) {
  const out: unknown[] = [];
  for await (const event of iterateSse(sseResponse(chunks))) out.push(event);
  return out;
}

describe("iterateSse", () => {
  it("parses one event per data line", async () => {
    assert.deepEqual(
      await collect([
        'data: {"choices":[{"delta":{"content":"Hello"}}]}\n\n',
        'data: {"choices":[{"delta":{"content":" world"}}]}\n\n',
      ]),
      [
        { choices: [{ delta: { content: "Hello" } }] },
        { choices: [{ delta: { content: " world" } }] },
      ],
    );
  });

  it("handles several events in one chunk and events split across chunks", async () => {
    assert.deepEqual(await collect(['data: {"a": 1}\n\ndata: {"b": 2}\n\n']), [{ a: 1 }, { b: 2 }]);
    assert.deepEqual(await collect(['data: {"c', 'hoices":', " []}\n\n"]), [{ choices: [] }]);
  });

  it("skips [DONE], empty payloads, comments and keepalives", async () => {
    assert.deepEqual(
      await collect([
        "data: \n\n",
        "data: [DONE]\n\n",
        ": ping\n\n",
        "data: :keepalive\n\n",
        'data: {"ok":true}\n\n',
      ]),
      [{ ok: true }],
    );
  });

  it("accepts CRLF line endings (Gemini) and a final line without a newline", async () => {
    assert.deepEqual(await collect(['data: {"x":1}\r\n\r\n', 'data: {"y":2}']), [
      { x: 1 },
      { y: 2 },
    ]);
  });
});
