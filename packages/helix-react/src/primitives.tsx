import type * as React from "react";
import { cx } from "./cx";
import type { SeriesSlot } from "./types";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary = the window's main action; ghost = secondary and presets; quiet = hop to another app. */
  variant?: "primary" | "ghost" | "quiet";
  /** 40px instead of 44px, for buttons inside rows. */
  compact?: boolean;
}

export function Button({
  variant = "primary",
  compact,
  className,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx("hx-btn", `hx-btn--${variant}`, compact && "hx-btn--compact", className)}
      {...rest}
    />
  );
}

export interface AppHeaderProps {
  /** The app's job in plain words, e.g. "LLM telemetry". */
  title: string;
  /** One sentence; interpolate {model} / {provider}, never hard-code a vendor. */
  subtitle?: React.ReactNode;
  /** At most one primary and one ghost Button. */
  actions?: React.ReactNode;
}

export function AppHeader({ title, subtitle, actions }: AppHeaderProps) {
  return (
    <div className="hx-apphead">
      <div>
        <h2 className="hx-apphead__title">{title}</h2>
        {subtitle ? <p className="hx-apphead__sub">{subtitle}</p> : null}
      </div>
      {actions ? <div className="hx-row-wrap">{actions}</div> : null}
    </div>
  );
}

export interface SectionProps {
  title: string;
  /** Usually one compact quiet Button that opens a related app. */
  action?: React.ReactNode;
  children: React.ReactNode;
}

export function Section({ title, action, children }: SectionProps) {
  return (
    <section className="hx-section">
      <div className="hx-section__head">
        <h3 className="hx-section__title">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export interface TileProps {
  /** Short metric name; uppercased by CSS. */
  label: string;
  /** Formatted value with unit; "—" when there is none. */
  value: string;
  hint?: string;
  /** Colours the value only, for a threshold with meaning. */
  tone?: "ink" | "ok" | "warn" | "bad";
}

export function Tile({ label, value, hint, tone = "ink" }: TileProps) {
  return (
    <div className="hx-tile">
      <div className="hx-tile__label">{label}</div>
      <div className={cx("hx-tile__value", tone !== "ink" && `hx-tone-${tone}`)}>{value}</div>
      {hint ? <div className="hx-tile__hint">{hint}</div> : null}
    </div>
  );
}

export interface BarProps {
  label: string;
  value: number;
  /** Formatted value shown on the right. */
  display: string;
  /** Default 100. */
  max?: number;
}

export function Bar({ label, value, display, max = 100 }: BarProps) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div>
      <div className="hx-bar__row">
        <span className="hx-bar__label">{label}</span>
        <span className="hx-bar__value">{display}</span>
      </div>
      <div className="hx-bar__track">
        <div className="hx-bar__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export interface NoteProps {
  children: React.ReactNode;
  /** error = a failure that names the provider and the fix. */
  tone?: "note" | "error";
}

export function Note({ children, tone = "note" }: NoteProps) {
  return (
    <p
      className={tone === "error" ? "hx-error" : "hx-note"}
      role={tone === "error" ? "alert" : undefined}
    >
      {children}
    </p>
  );
}

export type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** Mono figures for numeric inputs and ids. */
  mono?: boolean;
};

export function Field({ label, mono, className, ...rest }: FieldProps) {
  return (
    <label className="hx-field-label">
      <span>{label}</span>
      <input className={cx("hx-input", mono && "hx-input--mono", className)} {...rest} />
    </label>
  );
}

export type SelectFieldProps = React.SelectHTMLAttributes<HTMLSelectElement> & { label: string };

export function SelectField({ label, className, children, ...rest }: SelectFieldProps) {
  return (
    <label className="hx-field-label">
      <span>{label}</span>
      <select className={cx("hx-select", className)} {...rest}>
        {children}
      </select>
    </label>
  );
}

export interface ChartFrameProps {
  /** 160px default, 176px tall. */
  size?: "default" | "tall";
  /** Shown instead of the chart when there is too little data. */
  empty?: string | null;
  children?: React.ReactNode;
}

export function ChartFrame({ size = "default", empty, children }: ChartFrameProps) {
  return (
    <div className={cx("hx-chart", size === "tall" && "hx-chart--tall")}>
      {empty ? <div className="hx-chart__empty">{empty}</div> : children}
    </div>
  );
}

export interface LegendProps {
  /** One entry per series, in the order models were added. */
  items: { label: string; series: SeriesSlot }[];
}

export function Legend({ items }: LegendProps) {
  return (
    <div className="hx-legend">
      {items.map((it) => (
        <span key={it.label} className="hx-legend__item">
          <span className={cx("hx-legend__swatch", `hx-s${it.series}`)} aria-hidden />
          {it.label}
        </span>
      ))}
    </div>
  );
}

export interface KvPageMapProps {
  /** Total cells, 8–48. */
  pages: number;
  /** Trailing cells drawn as waste. */
  wastePages: number;
}

export function KvPageMap({ pages, wastePages }: KvPageMapProps) {
  const total = Math.max(0, Math.round(pages));
  const waste = Math.max(0, Math.min(total, Math.round(wastePages)));
  return (
    <div className="hx-kvmap" role="img" aria-label={`${total} KV pages, ${waste} wasted`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cx("hx-kvmap__cell", i >= total - waste && "is-waste")} />
      ))}
    </div>
  );
}

export interface StreamPanelProps {
  /** Streamed output, shown raw (no markdown). */
  text: string;
  running?: boolean;
  /** Shown while running and nothing has arrived. */
  placeholder?: string;
}

export function StreamPanel({
  text,
  running,
  placeholder = "Waiting for first token…",
}: StreamPanelProps) {
  return (
    <pre className="hx-stream hx-scroll" aria-live="polite">
      {text || (running ? placeholder : "")}
      {running && text ? <span className="hx-caret" aria-hidden /> : null}
    </pre>
  );
}

export interface SuiteRowProps {
  title: string;
  blurb: string;
  action: React.ReactNode;
}

export function SuiteRow({ title, blurb, action }: SuiteRowProps) {
  return (
    <div className="hx-row">
      <div>
        <div className="hx-row__title">{title}</div>
        <div className="hx-row__blurb">{blurb}</div>
      </div>
      {action}
    </div>
  );
}
