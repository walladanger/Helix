import type * as React from "react";

/** Any outline icon component, e.g. from lucide-react. Helix draws them with currentColor. */
export type IconComponent = React.ComponentType<{
  className?: string;
  strokeWidth?: number;
  "aria-hidden"?: boolean | "true" | "false";
}>;

/** Series slot for a model in a comparison: fixed by the order models were added. */
export type SeriesSlot = 1 | 2 | 3 | 4 | 5;

/** The three wire protocols every provider speaks. */
export type ProviderFamily = "openai" | "anthropic" | "gemini";

/** How ready a provider is, as the UI shows it. Always rendered with a word. */
export type ProviderStatusKind = "ready" | "nokey" | "error" | "local" | "checking";

export interface Provider {
  /** "xai", "anthropic", "custom" … Nothing in the UI branches on it. */
  id: string;
  /** "xAI", "Anthropic", "Custom endpoint". */
  name: string;
  /** Two letters: XA, AN, CU. */
  monogram: string;
}

/** $ per 1M tokens. cachedPerM null means cached input bills as input. */
export interface ModelPrice {
  inputPerM: number;
  outputPerM: number;
  cachedPerM: number | null;
}

export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";
