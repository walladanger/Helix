import { createServerFn } from "@tanstack/react-start";
import {
  answerRelevance,
  CODE_ITEMS,
  contextPrecision,
  faithfulness,
  GSM_ITEMS,
  MMLU_ITEMS,
  RAG_QUERY,
  retrieveDocs,
} from "../evals";
import {
  costUsd,
  DEFAULT_MODEL,
  isValidModelId,
  isValidPrice,
  resolvePrice,
  type ModelPrice,
  type TokenUsage,
} from "../models";
import { isProviderId, type ProviderId } from "../providers";
import { entropy, extractFn, lastNumber, letterOf, runTests } from "./eval-scoring.ts";

export type EvalSuiteId = "mmlu" | "gsm8k" | "humaneval" | "rag";

export type EvalResult =
  | { ok: false; error: string }
  | {
      ok: true;
      suite: EvalSuiteId;
      provider: ProviderId;
      /** The model that served the run (a fallback can change it). */
      model: string;
      passed: number;
      total: number;
      score: number;
      notes: string[];
      /** Null when no price is known for the model. */
      costUsd: number | null;
      tokens: { input: number; output: number };
      entropyBpc: number | null;
      extra?: {
        contextPrecision: number;
        faithfulness: number;
        answerRelevance: number;
        answer: string;
      };
    };

type Target = { provider: ProviderId; model: string; price: ModelPrice | null };

async function complete(target: Target, prompt: string, maxTokens: number) {
  const { completeChat } = await import("./registry.ts");
  const { ProviderError } = await import("./chat.ts");
  try {
    const res = await completeChat({
      provider: target.provider,
      model: target.model,
      system:
        "Follow the user format exactly. No preamble, no markdown fences unless asked for code only.",
      prompt,
      maxTokens,
    });
    return { ok: true as const, text: res.text, usage: res.usage, model: res.model };
  } catch (err) {
    return {
      ok: false as const,
      error: err instanceof ProviderError ? err.message : "The provider request failed",
    };
  }
}

function tally(usages: TokenUsage[], price: ModelPrice | null) {
  let cost: number | null = 0;
  let input = 0;
  let output = 0;
  for (const u of usages) {
    input += u.inputTokens;
    output += u.outputTokens;
    const c = costUsd(u, price);
    cost = c == null || cost == null ? null : cost + c;
  }
  return { costUsd: cost, tokens: { input, output } };
}

export const runEvalSuite = createServerFn({ method: "POST" })
  .validator(
    (input: { suite: EvalSuiteId; provider: ProviderId; model: string; price?: ModelPrice | null }) =>
      input,
  )
  .handler(async ({ data }): Promise<EvalResult> => {
    const provider = isProviderId(data.provider) ? data.provider : DEFAULT_MODEL.provider;
    const modelId = isValidModelId(data.model) ? data.model : DEFAULT_MODEL.model;
    const target: Target = {
      provider,
      model: modelId,
      price: isValidPrice(data.price) ? data.price : resolvePrice({ provider, model: modelId }),
    };
    if (data.suite === "mmlu") {
      const prompt = MMLU_ITEMS.map(
        (q, i) =>
          `${i + 1}. (${q.subject}) ${q.question}\nA. ${q.choices[0]}\nB. ${q.choices[1]}\nC. ${q.choices[2]}\nD. ${q.choices[3]}`,
      ).join("\n\n");
      const res = await complete(
        target,
        `Answer each multiple-choice question with the letter only, one per line as "1. X".\n\n${prompt}`,
        80,
      );
      if (!res.ok) return res;
      const lines = res.text.split("\n").map((l) => letterOf(l));
      let passed = 0;
      const notes: string[] = [];
      MMLU_ITEMS.forEach((q, i) => {
        const got = lines[i] || letterOf(res.text);
        if (got === q.answer) passed += 1;
        else notes.push(`${q.id}: got ${got || "∅"}, expected ${q.answer}`);
      });
      return {
        ok: true,
        suite: "mmlu",
        provider,
        model: res.model,
        passed,
        total: MMLU_ITEMS.length,
        score: passed / MMLU_ITEMS.length,
        notes,
        ...tally([res.usage], target.price),
        entropyBpc: entropy(res.text),
      };
    }
    if (data.suite === "gsm8k") {
      const prompt = GSM_ITEMS.map((q, i) => `${i + 1}. ${q.question}`).join("\n");
      const res = await complete(
        target,
        `Solve each. Reply with one line per item as "1. <number>" — the number only after the dot.\n\n${prompt}`,
        80,
      );
      if (!res.ok) return res;
      const lines = res.text.split("\n");
      let passed = 0;
      const notes: string[] = [];
      GSM_ITEMS.forEach((q, i) => {
        const got = lastNumber(lines[i] ?? res.text);
        if (got === q.answer) passed += 1;
        else notes.push(`${q.id}: got ${Number.isFinite(got) ? got : "∅"}, expected ${q.answer}`);
      });
      return {
        ok: true,
        suite: "gsm8k",
        provider,
        model: res.model,
        passed,
        total: GSM_ITEMS.length,
        score: passed / GSM_ITEMS.length,
        notes,
        ...tally([res.usage], target.price),
        entropyBpc: entropy(res.text),
      };
    }
    if (data.suite === "humaneval") {
      let passed = 0;
      let total = 0;
      const notes: string[] = [];
      const usages: TokenUsage[] = [];
      let usedModel = target.model;
      let blob = "";
      for (const item of CODE_ITEMS) {
        const res = await complete(
          target,
          `${item.prompt}\nReturn only the function source. No markdown.`,
          120,
        );
        if (!res.ok) return res;
        usedModel = res.model;
        usages.push(res.usage);
        blob += res.text;
        const src = extractFn(res.text, item.name);
        total += item.tests.length;
        if (!src) {
          notes.push(`${item.name}: could not parse a safe function`);
          continue;
        }
        const run = runTests(src, item.name, item.tests);
        passed += run.passed;
        notes.push(...run.notes);
      }
      return {
        ok: true,
        suite: "humaneval",
        provider,
        model: usedModel,
        passed,
        total,
        score: total ? passed / total : 0,
        notes,
        ...tally(usages, target.price),
        entropyBpc: entropy(blob),
      };
    }
    const retrieved = retrieveDocs(RAG_QUERY, 4);
    const ids = retrieved.map((r) => r.doc.id);
    const context = retrieved
      .map((r) => `[${r.doc.id}] ${r.doc.title}: ${r.doc.text}`)
      .join("\n");
    const res = await complete(
      target,
      `Answer using only the context. If the context is insufficient, say you don't know.\n\nContext:\n${context}\n\nQuestion: ${RAG_QUERY}`,
      160,
    );
    if (!res.ok) return res;
    const ctxJoin = retrieved.map((r) => r.doc.text).join(" ");
    const extra = {
      contextPrecision: contextPrecision(ids),
      faithfulness: faithfulness(res.text, ctxJoin),
      answerRelevance: answerRelevance(res.text, RAG_QUERY),
      answer: res.text,
    };
    const score = (extra.contextPrecision + extra.faithfulness + extra.answerRelevance) / 3;
    return {
      ok: true,
      suite: "rag",
      provider,
      model: res.model,
      passed: Math.round(score * 3),
      total: 3,
      score,
      notes: [`Retrieved ${ids.join(", ")}`],
      ...tally([res.usage], target.price),
      entropyBpc: entropy(res.text),
      extra,
    };
  });
