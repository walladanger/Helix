import { THEME_OPTIONS } from "./theme";
import type { ThemePreference } from "./types";

export interface ThemeSwitchProps {
  value: ThemePreference;
  onChange: (value: ThemePreference) => void;
}

/** System / Light / Dark, as a radio group. Pair it with useApplyTheme(value). */
export function ThemeSwitch({ value, onChange }: ThemeSwitchProps) {
  return (
    <div role="radiogroup" aria-label="Theme" className="hx-seg">
      {THEME_OPTIONS.map((t) => (
        <button
          key={t.id}
          type="button"
          role="radio"
          aria-checked={value === t.id}
          className="hx-seg__opt"
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
