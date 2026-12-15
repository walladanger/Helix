# Brief: artwork, promotional artwork and banners for two design systems

You are making marketing and brand artwork for two existing design systems. You are not designing anything new. Every piece you make must look as if the original product team made it: the design system is the authority on colour, type, shape, spacing, imagery and voice, and it overrides your own taste, trends, and any stock style. When this brief and a design system disagree, the design system wins.

## Sources of truth (read these first, in full)

1. **Helix design system**: https://claude.ai/artifact/CyETQtxetvUfVeLS976KTp
   - Repo copy: `walladanger/Helix`, folder `docs/design-system/` (`README.md`, `providers.md`, `charts.md`, components, `assets/`), plus `packages/helix-css/tokens.css`.
   - Reference screenshots: `assets/Screenshots/helix-app-dark.png` and `helix-app-light.png` (repo: `docs/design-system/screenshots/`).
2. **Atomic design system**: https://claude.ai/artifact/SCn7W2giZBZ7nDhNyNAc33
   - Repo copy: `walladanger/Atomic-design-system` (`README.md`, `tokens.json`, `components/`, `assets/`, `NOTICE.md`).
   - Reference screenshots: `assets/Screenshots/` (repo: `screenshots/`): window, settings and cover, light and dark.

Before making anything, write a one-page style digest for each system, quoting its tokens, fonts, radii, shadows, imagery rules and voice rules. Put the digest at the top of your hand-off, and check every piece against it.

## Deliverables (for each system, separately; never mix the two)

| Piece | Size (px) | Notes |
|---|---|---|
| Hero key art | 2880×1800 | The product's real UI as the subject (from the screenshots or rebuilt from the system's components) |
| Social share card | 1200×630 | Logo, one-line promise, UI crop |
| Square post | 1080×1080 | One component or feature per post; make 3 |
| Story / vertical | 1080×1920 | One message, one UI crop |
| Web banner | 1500×500 and 728×90 | Header and leaderboard |
| GitHub repo banner | 1280×640 | For the repo's social preview |
| Feature tiles | 800×600, ×4 | e.g. status grammar, provider-agnostic, Windows window, light and dark |

For each piece, deliver a light and a dark version where the system has both themes. Give each piece an editable source (SVG or HTML/CSS built from the system's own tokens and classes) plus a PNG export at 2×.

## Rules that apply to both

- **Use the system's own files.** Take colours only from its tokens (`tokens.css` / `tokens.json`), type only from its fonts, and shapes only from its radius and shadow tokens. Never introduce a new hue, gradient, font, texture, glow, 3D effect or illustration style that the system doesn't already contain.
- **Show the real product.** The hero of every piece is genuine UI: screenshots, or the components rendered with the system's CSS. No fake mock-ups, devices or features the product doesn't have.
- **Provider-agnostic.** Both systems forbid taking on a model vendor's colours, logos or voice. Never make a vendor the subject or the colour of a piece.
- **Voice.** Write copy in each system's own voice and casing: sentence case, short, no hype, no exclamation marks, no emoji, no "AI-powered".
- **Accessibility.** Text must reach 4.5:1 contrast (3:1 for text 24px and larger) in every version, measured.
- **Layout.** Use the system's spacing scale and keep generous margins. Keep the logo at its minimum size or larger, with clear space equal to its height.

## Helix specifics

- A quiet instrument panel: "steel on dusk", mono numerals, one shadow (`shadow-window`).
- Fonts: Figtree for words; IBM Plex Mono with tabular figures for every number, unit and model id.
- The single brand hue is `color-accent` (steel). `color-ok`, `color-warn` and `color-bad` mean state only.
- Comparisons use `color-series-1…5`, never status colours and never a vendor's colours.
- The only photograph is the dusk-lake wallpaper (`assets/Imagery/wallpaper.jpg`) under its scrim. Text on the photo uses `color-on-photo`.
- Windows float on that wallpaper, with a floating taskbar.
- Providers appear only as two-letter monograms (`ProviderBadge`), never as vendor logos.
- Logo: `assets/Logos/helix-mark.svg`, in `color-ink`.
- Copy tone: terse, technical and honest about estimates, e.g. "Measure any model: speed, memory, quality, cost."

## Atomic design system specifics

- A soft, tactile look: pill controls on quiet wells, lifted cards, sentence case.
- One saturated hue, `brand` #006AFF, used for the primary action, focus and "running". Everything else is ink on paper.
- Fonts: Figtree for the interface, DM Mono for paths, ids and numbers.
- Surfaces: `well`, `paper` and `lift`, with `sh-card`, `sh-pop`, and `sh-comp` (the composer card only).
- Status grammar: running = brand pulsing, waiting for you = amber, failed = critical, done = filled brand, read = hollow ring.
- The Windows window has a 52px title band, with minimise, maximise and close on the right.
- Vendor marks appear only small, on the neutral `badge` disc with `badge-ring`, never recoloured and never the subject.
- Logo: `assets/Brand/atomic-mark.svg` and `atomic-wordmark.svg`. Never use Atomic Bot's own logo, app icon or name styling.
- Wherever it appears publicly, the piece or its accompanying text must make clear that the system is independent: it is derived from Atomic Agent (MIT) and is not made or endorsed by Atomic Bot.
- Copy tone: calm and plain, e.g. "Soft, quiet, provider-agnostic."

## Hand-off

1. The two style digests.
2. A contact sheet of every piece per system, in light and dark.
3. Source files and 2× PNGs, named `<system>-<piece>-<theme>.png`.
4. A short table for each piece: the tokens used, the fonts used, and measured contrast for every text layer.
5. A self-review that lists anything in the work that departs from its design system, with the reason. The default is no departures.

Ask before you invent anything the design systems don't define.
