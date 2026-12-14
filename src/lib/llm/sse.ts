/**
 * Read a Server-Sent Events body and yield each `data:` payload parsed as
 * JSON. Works for OpenAI-compatible streams and Gemini's `alt=sse` stream.
 * `[DONE]`, empty payloads and unparseable keepalives are skipped.
 */
export async function* iterateSse<T = unknown>(res: Response): AsyncGenerator<T> {
  const reader = res.body?.getReader();
  if (!reader) return;
  const dec = new TextDecoder();
  let buf = "";

  function* drain(lines: string[]): Generator<T> {
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        yield JSON.parse(payload) as T;
      } catch {
        /* ignore keepalives */
      }
    }
  }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    yield* drain(lines);
  }
  buf += dec.decode();
  if (buf) yield* drain([buf]);
}
