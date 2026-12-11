/** Test-only helpers for faking upstream HTTP responses. */

export function sseBody(
  events: unknown[],
  opts: { named?: boolean } = {},
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const event of events) {
        const name =
          opts.named && typeof event === "object" && event && "type" in event
            ? `event: ${(event as { type: string }).type}\n`
            : "";
        controller.enqueue(encoder.encode(`${name}data: ${JSON.stringify(event)}\n\n`));
      }
      controller.close();
    },
  });
}

export function sseResponse(events: unknown[], opts: { named?: boolean } = {}): Response {
  return new Response(sseBody(events, opts), {
    status: 200,
    headers: { "content-type": "text/event-stream" },
  });
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export type Captured = { url: string; init: RequestInit & { headers?: unknown } };

/** Replace global fetch for one test; returns the captured calls and a restore function. */
export function stubFetch(
  handler: (url: string, init: RequestInit) => Response | Promise<Response>,
) {
  const original = globalThis.fetch;
  const calls: Captured[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    calls.push({ url, init });
    return handler(url, init);
  }) as typeof fetch;
  return {
    calls,
    restore() {
      globalThis.fetch = original;
    },
  };
}

export function headerOf(init: RequestInit, name: string): string | null {
  const h = init.headers;
  if (!h) return null;
  if (typeof (h as Headers).get === "function") return (h as Headers).get(name);
  if (Array.isArray(h)) {
    const hit = h.find(([k]) => k.toLowerCase() === name.toLowerCase());
    return hit ? hit[1] : null;
  }
  const rec = h as Record<string, string>;
  const key = Object.keys(rec).find((k) => k.toLowerCase() === name.toLowerCase());
  return key ? rec[key] : null;
}

export async function collect<T>(gen: AsyncIterable<T>): Promise<T[]> {
  const out: T[] = [];
  for await (const item of gen) out.push(item);
  return out;
}
