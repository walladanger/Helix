import { useEffect } from "react";
import type { ResolvedTheme, ThemePreference } from "./types";

/** Browser-chrome colour for each theme: color-dusk, the page ground. */
export const THEME_COLOR: Record<ResolvedTheme, string> = {
  dark: "#0e1218",
  light: "#e9ecf0",
};

export const THEME_OPTIONS: ReadonlyArray<{ id: ThemePreference; label: string }> = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

export function resolveTheme(pref: ThemePreference, systemDark: boolean): ResolvedTheme {
  if (pref === "light" || pref === "dark") return pref;
  return systemDark ? "dark" : "light";
}

/** Sets data-theme and color-scheme on <html> and updates <meta name="theme-color">. */
export function applyTheme(theme: ResolvedTheme): void {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
}

/**
 * An inline script for <head> that applies the saved preference before first paint, so a
 * reload never flashes the other theme. It reads a plain "system" | "light" | "dark" string
 * from localStorage under `storageKey`.
 */
export function themeBootScript(storageKey = "helix-theme"): string {
  const key = JSON.stringify(storageKey);
  return `(function(){var d=document.documentElement;var t="dark";try{var p=localStorage.getItem(${key});if(p!=="light"&&p!=="dark")p="system";t=p==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p;}catch(e){}d.dataset.theme=t;d.style.colorScheme=t;})();`;
}

/** Applies a preference and, for "system", keeps following the device setting. */
export function useApplyTheme(pref: ThemePreference): void {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => applyTheme(resolveTheme(pref, media.matches));
    sync();
    if (pref !== "system") return;
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [pref]);
}
