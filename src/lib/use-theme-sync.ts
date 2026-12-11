import { useEffect, useSyncExternalStore } from "react";
import { useDesk } from "./store";
import { applyTheme, resolveTheme } from "./theme";

// The persist API only exists in the browser (no storage on the server), so
// these are called by React on the client only; the server snapshot is false.
const subscribeHydration = (onChange: () => void) => useDesk.persist.onFinishHydration(onChange);
const getHydrated = () => useDesk.persist.hasHydrated();
const getServerHydrated = () => false;

/** Keeps <html data-theme> in step with the setting and, on System, the OS. */
export function useThemeSync() {
  const pref = useDesk((s) => s.settings.theme);
  const hydrated = useSyncExternalStore(subscribeHydration, getHydrated, getServerHydrated);

  useEffect(() => {
    // Until the saved choice loads, the boot script's theme stands.
    if (!hydrated) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => applyTheme(resolveTheme(pref, media.matches));
    sync();
    if (pref !== "system") return;
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [pref, hydrated]);
}
