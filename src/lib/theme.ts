import type { ThemePref } from "./types";

export type ResolvedTheme = "light" | "dark";

/** Browser-chrome colour for each theme (the `dusk` page ground). */
export const THEME_COLOR: Record<ResolvedTheme, string> = {
  dark: "#0e1218",
  light: "#e9ecf0",
};

export function resolveTheme(pref: ThemePref, systemDark: boolean): ResolvedTheme {
  if (pref === "light" || pref === "dark") return pref;
  return systemDark ? "dark" : "light";
}

/**
 * Runs in <head> before first paint, so a saved Light/Dark choice never
 * flashes the other theme. Reads the same localStorage entry the store uses.
 */
export const THEME_BOOT_SCRIPT = `(function(){var d=document.documentElement;var t="dark";try{var p="system";var raw=localStorage.getItem("helix-desk-v1");if(raw){var s=JSON.parse(raw);var v=s&&s.state&&s.state.settings&&s.state.settings.theme;if(v==="light"||v==="dark")p=v;}t=p==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p;}catch(e){}d.dataset.theme=t;d.style.colorScheme=t;})();`;

export function applyTheme(theme: ResolvedTheme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
}
