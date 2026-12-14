# SuiteRow

A list row with a title, a one-line blurb and a trailing action, on the `color-ink-5` wash.

**Source:** the "Run a slice" list in `src/components/apps/EvalSuite.tsx`. Classes: `hx-rows`, `hx-row`, `hx-row__title`, `hx-row__blurb`.

## The consumer provides
- `title` — "MMLU slice", "RAG trio".
- `blurb` — what the run does and how big it is: "Six multiple-choice items across science, CS, and humanities."
- An action: a compact `ghost` button whose label becomes "Running…" (disabled) while that row runs; other rows' buttons disable too.

## Rules
- Rows stack `space-2` apart, `radius-md`, `space-3` padding. The action never wraps under the text.
- Also the pattern for provider rows in Settings (see `ModelPicker`).
