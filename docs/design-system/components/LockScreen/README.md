# LockScreen

The sleep state: the wallpaper dimmed behind `color-scrim-55` with a 2px blur, a large mono clock and one line telling you how to wake it.

**Source:** the `asleep` overlay in `src/components/desktop/Desktop.tsx`. Classes: `hx-lock`, `hx-lock__clock`, `hx-lock__hint`.

## The consumer provides
- The time, and the wake line: "Click to wake Helix". The whole overlay is one button.

## Rules
- Clock in `lock-clock` (mono 60px) with a 0 2px 12px black drop shadow; clock in `color-on-photo`, hint in `body` at `color-on-photo-80`, `space-2` below; the block sits 96px above the bottom. The scrim and text are the same in Light and Dark: they sit on the photo, not on a themed surface.
