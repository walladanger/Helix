import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { resolveTheme, THEME_BOOT_SCRIPT, THEME_COLOR } from "./theme.ts";

describe("resolveTheme", () => {
  it("honours an explicit choice whatever the system says", () => {
    assert.equal(resolveTheme("light", true), "light");
    assert.equal(resolveTheme("dark", false), "dark");
  });

  it("follows the system when set to System", () => {
    assert.equal(resolveTheme("system", true), "dark");
    assert.equal(resolveTheme("system", false), "light");
  });
});

describe("THEME_BOOT_SCRIPT", () => {
  function run(stored: string | null, systemDark: boolean, throwOnRead = false) {
    const root = { dataset: {} as Record<string, string>, style: {} as Record<string, string> };
    const sandbox = {
      document: { documentElement: root },
      localStorage: {
        getItem: (key: string) => {
          if (throwOnRead) throw new Error("blocked");
          return key === "helix-desk-v1" ? stored : null;
        },
      },
      window: { matchMedia: () => ({ matches: systemDark }) },
    };
    new Function("document", "localStorage", "window", THEME_BOOT_SCRIPT)(
      sandbox.document,
      sandbox.localStorage,
      sandbox.window,
    );
    return { theme: root.dataset.theme, scheme: root.style.colorScheme };
  }

  const saved = (theme: string) => JSON.stringify({ state: { settings: { theme } }, version: 1 });

  it("applies a saved Light or Dark choice", () => {
    assert.deepEqual(run(saved("light"), true), { theme: "light", scheme: "light" });
    assert.deepEqual(run(saved("dark"), false), { theme: "dark", scheme: "dark" });
  });

  it("follows the system with no save or a System save", () => {
    assert.equal(run(null, false).theme, "light");
    assert.equal(run(saved("system"), true).theme, "dark");
  });

  it("falls back to dark when storage is blocked or corrupt", () => {
    assert.equal(run(null, false, true).theme, "dark");
    assert.equal(run("{not json", false).theme, "dark");
  });

  it("has a browser colour for each theme", () => {
    assert.deepEqual(Object.keys(THEME_COLOR).sort(), ["dark", "light"]);
  });
});
