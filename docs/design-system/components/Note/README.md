# Note

A caveat or explanation under a section, in `note` type and `color-faint`; and its sibling, the inline error line in `color-bad`.

**Source:** `Note` in `src/components/apps/shared.tsx`; error lines inline in `Bench.tsx` and `EvalSuite.tsx`. Classes: `hx-note`, `hx-error`.

## The consumer provides
- One to three sentences that say what a number can't tell you: how it was estimated, what the provider doesn't expose, what to do first.
- For errors: the message, naming the provider when the provider is the cause.

## Voice
- Plain and specific. Real copy: "Prompt processing throughput is tokens in the prompt divided by TTFT. On a hosted API that includes queueing, so treat it as a lower bound."
- Provider-neutral: "Hosted APIs do not expose GPU counters", not "Grok doesn't expose…". When one provider lacks something, name it from data: "{provider} does not return token log-probs, so bits-per-character stands in for perplexity."
- `color-faint` misses AA at 12px (3.3–3.9:1, a source pair kept exact). Never put the only copy of something the user must act on in a note; errors use `hx-error`.
