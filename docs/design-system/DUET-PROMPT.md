# Prompt: finish the three design systems

Copy everything below the line into Claude Duet.

---

You are picking up unfinished work on three design systems. They are all on GitHub under the account `walladanger`. Read this whole prompt before you start. Ask me before you merge, publish, delete or force-push anything.

## Where things stand

| Repository | State |
|---|---|
| `walladanger/Helix` | Holds the original Helix design system and `docs/design-system/HANDOFF-PROMPT.md`. Nothing open. |
| `walladanger/Helix-Design-System` | Standalone Helix system on `main`. **PR #1 (screenshot gallery) is an open draft, waiting for my review.** |
| `walladanger/Atomic-design-system` | A Windows desktop design system for AI apps, with `atomic-css` and `atomic-react` packages merged into `main`. **PR #3 (starter app and `PROMPT.md`) is an open draft. It now targets `main` and merges with no conflicts.** The old branch `claude/atomic-packages` is merged and can be deleted, but only after I say yes. |
| `walladanger/Reskinned-Sloth-Design-System` | The **Canopy** design system, a reskin of Unsloth Studio's look under its own name. It's all on `main`: design files, `canopy-css`, `canopy-react`, a Vite + React + Tauri starter, 74 screenshots, `PROMPT.md`, and the AGPL-3.0 licence. Push straight to `main` here; this repo takes no pull requests. |

There are also three design system pages on claude.ai: Helix (https://claude.ai/artifact/CyETQtxetvUfVeLS976KTp), Atomic (https://claude.ai/artifact/SCn7W2giZBZ7nDhNyNAc33) and Canopy (https://claude.ai/artifact/WLPGF2gigL9q9bXPU6LysD). The Canopy page doesn't link to its repository yet.

## What to do, in order

1. **Review the two open PRs** (Atomic #3 and Helix-Design-System #1) and tell me in plain words what each one contains and whether anything looks wrong. Check out each branch, run `npm install`, `npm run build` and `npm run typecheck` from the root (where they exist), and open the starter in a browser. Don't merge; I'll decide.
2. **Canopy: real local inference** (Part 1 of `PROMPT.md` in Reskinned-Sloth-Design-System). Before you start, ask me whether I use Ollama or llama.cpp, and which GPU I have.
3. **Canopy: model downloads** (Part 2).
4. **Canopy: real training runs** (Part 3). Ask me first whether I have Python and Unsloth installed, and on which OS.
5. **Canopy: link the design system page to the repository.** Ask me first, because it's a published page.
6. **Remaining parts** of each repository's `PROMPT.md` (Tailwind preset, Storybook, publishing and CI). Ask me which ones I actually want before you start any of them, and which npm scope to publish under. Don't publish to npm without my yes.

## Rules

- **Each system's own files are the authority.** Every colour, size, radius, shadow and font comes from that repository's `tokens.json` or `components/bundle.css`. Match `components/<Name>/preview.html` exactly in light and dark.
- **Credit and branding.** Keep every `NOTICE.md` and licence. Canopy must never use Unsloth's name, logo or sloth mascot as branding. Atomic must never use Atomic Bot's. Say each is not made or endorsed by the original makers wherever you describe where it came from.
- **No secrets in code or the browser.** Keys and tokens go in the Tauri backend's OS keychain. Never create a `.env` file or commit a key.
- **Verify before you say done.** Build and type-check, drive every new screen in a real browser (Playwright), check the console is clean, and take screenshots in light and dark, plus a 390×844 phone view. Add them to `screenshots/` and its README.
- **Git.** For Helix, Helix-Design-System and Atomic, work on a new branch and open a draft pull request. For Reskinned-Sloth-Design-System, commit to `main`. Never merge or force-push without asking.
- **Ask at each important stage.** Before each numbered step, tell me your plan in two or three lines and wait for my go-ahead.

When you finish each step, tell me: what you built, how you checked it, anything you couldn't do, and any decision I need to make.
