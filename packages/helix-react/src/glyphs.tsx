/** The few Lucide glyphs the chrome needs, inlined so the package has no icon dependency. */
type GlyphProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function MinusGlyph({ className }: GlyphProps) {
  return (
    <svg {...base} className={className}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function SquareGlyph({ className }: GlyphProps) {
  return (
    <svg {...base} className={className}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
    </svg>
  );
}

export function XGlyph({ className }: GlyphProps) {
  return (
    <svg {...base} className={className}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function SearchGlyph({ className }: GlyphProps) {
  return (
    <svg {...base} className={className}>
      <path d="m21 21-4.34-4.34" />
      <circle cx="11" cy="11" r="8" />
    </svg>
  );
}

export function PowerGlyph({ className }: GlyphProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 2v10" />
      <path d="M18.4 6.6a9 9 0 1 1-12.77.04" />
    </svg>
  );
}

/** The Helix mark: a rounded square holding two wave strands, the back one at 45%. */
export function HelixMark({ className }: GlyphProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="4"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.9"
      />
      <path
        d="M6 15.5c2.2-4.8 4.4-4.8 6.6 0s4.4 4.8 6.4 0"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M6 10.5c2.2-4.2 4.4-4.2 6.6 0s4.4 4.2 6.4 0"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}
