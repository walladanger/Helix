/**
 * Helix — the public API of @helix/react (packages/helix-react in walladanger/Helix), generated
 * from its TypeScript source. Each component renders the hx- classes in packages/helix-css/helix.css
 * (published as @helix/css: tokens.css + helix.css), so the same contracts hold in Dark and Light.
 */

import type * as React from 'react';

// ---------- Shared types ----------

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

// ---------- Primitives ----------

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** primary = the window's main action; ghost = secondary and presets; quiet = hop to another app. */
    variant?: "primary" | "ghost" | "quiet";
    /** 40px instead of 44px, for buttons inside rows. */
    compact?: boolean;
}
export declare function Button({ variant, compact, className, type, ...rest }: ButtonProps): React.JSX.Element;
export interface AppHeaderProps {
    /** The app's job in plain words, e.g. "LLM telemetry". */
    title: string;
    /** One sentence; interpolate {model} / {provider}, never hard-code a vendor. */
    subtitle?: React.ReactNode;
    /** At most one primary and one ghost Button. */
    actions?: React.ReactNode;
}
export declare function AppHeader({ title, subtitle, actions }: AppHeaderProps): React.JSX.Element;
export interface SectionProps {
    title: string;
    /** Usually one compact quiet Button that opens a related app. */
    action?: React.ReactNode;
    children: React.ReactNode;
}
export declare function Section({ title, action, children }: SectionProps): React.JSX.Element;
export interface TileProps {
    /** Short metric name; uppercased by CSS. */
    label: string;
    /** Formatted value with unit; "—" when there is none. */
    value: string;
    hint?: string;
    /** Colours the value only, for a threshold with meaning. */
    tone?: "ink" | "ok" | "warn" | "bad";
}
export declare function Tile({ label, value, hint, tone }: TileProps): React.JSX.Element;
export interface BarProps {
    label: string;
    value: number;
    /** Formatted value shown on the right. */
    display: string;
    /** Default 100. */
    max?: number;
}
export declare function Bar({ label, value, display, max }: BarProps): React.JSX.Element;
export interface NoteProps {
    children: React.ReactNode;
    /** error = a failure that names the provider and the fix. */
    tone?: "note" | "error";
}
export declare function Note({ children, tone }: NoteProps): React.JSX.Element;
export type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    /** Mono figures for numeric inputs and ids. */
    mono?: boolean;
};
export declare function Field({ label, mono, className, ...rest }: FieldProps): React.JSX.Element;
export type SelectFieldProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
    label: string;
};
export declare function SelectField({ label, className, children, ...rest }: SelectFieldProps): React.JSX.Element;
export interface ChartFrameProps {
    /** 160px default, 176px tall. */
    size?: "default" | "tall";
    /** Shown instead of the chart when there is too little data. */
    empty?: string | null;
    children?: React.ReactNode;
}
export declare function ChartFrame({ size, empty, children }: ChartFrameProps): React.JSX.Element;
export interface LegendProps {
    /** One entry per series, in the order models were added. */
    items: {
        label: string;
        series: SeriesSlot;
    }[];
}
export declare function Legend({ items }: LegendProps): React.JSX.Element;
export interface KvPageMapProps {
    /** Total cells, 8–48. */
    pages: number;
    /** Trailing cells drawn as waste. */
    wastePages: number;
}
export declare function KvPageMap({ pages, wastePages }: KvPageMapProps): React.JSX.Element;
export interface StreamPanelProps {
    /** Streamed output, shown raw (no markdown). */
    text: string;
    running?: boolean;
    /** Shown while running and nothing has arrived. */
    placeholder?: string;
}
export declare function StreamPanel({ text, running, placeholder }: StreamPanelProps): React.JSX.Element;
export interface SuiteRowProps {
    title: string;
    blurb: string;
    action: React.ReactNode;
}
export declare function SuiteRow({ title, blurb, action }: SuiteRowProps): React.JSX.Element;

// ---------- Desktop shell ----------

export interface WindowProps {
    title: string;
    icon: IconComponent;
    /** The focused window's title bar is color-mica-2: the only focus cue between windows. */
    focused?: boolean;
    maximized?: boolean;
    onMinimize?: () => void;
    onMaximize?: () => void;
    onClose?: () => void;
    /** Position and size; the consumer owns drag, resize and z-order. */
    style?: React.CSSProperties;
    /** Pointer-down on the title bar, to start a drag. */
    onBarPointerDown?: React.PointerEventHandler<HTMLElement>;
    children: React.ReactNode;
}
export declare function Window({ title, icon: Icon, focused, maximized, onMinimize, onMaximize, onClose, style, onBarPointerDown, children, }: WindowProps): React.JSX.Element;
export interface TaskbarApp {
    id: string;
    title: string;
    icon: IconComponent;
    running?: boolean;
    focused?: boolean;
}
export interface TaskbarProps {
    apps: TaskbarApp[];
    onApp?: (id: string) => void;
    startOpen?: boolean;
    onStart?: () => void;
    onSearch?: () => void;
    /** Per-family usage; when given, the tray shows the usage ring. */
    usage?: FamilyUsage[];
    /** e.g. "53 t/s" or "idle". */
    readout: string;
    /** "usage", or "notice" when there is an alert. */
    readoutSub: string;
    trayOpen?: boolean;
    onTray?: () => void;
    now: Date;
    clockOpen?: boolean;
    onClock?: () => void;
}
export declare function Taskbar({ apps, onApp, startOpen, onStart, onSearch, usage, readout, readoutSub, trayOpen, onTray, now, clockOpen, onClock, }: TaskbarProps): React.JSX.Element;
export interface FlyoutProps {
    /** 352px instead of 256px: the tray flyout. */
    wide?: boolean;
    label?: string;
    children: React.ReactNode;
}
export declare function Flyout({ wide, label, children }: FlyoutProps): React.JSX.Element;
export interface StartMenuApp {
    id: string;
    title: string;
    /** Matched by search, e.g. "latency throughput". */
    hint: string;
    icon: IconComponent;
}
export interface StartMenuProps {
    apps: StartMenuApp[];
    onOpen: (id: string) => void;
    onSleep: () => void;
}
export declare function StartMenu({ apps, onOpen, onSleep }: StartMenuProps): React.JSX.Element;
export interface DesktopIconProps {
    title: string;
    icon: IconComponent;
    onOpen: () => void;
}
export declare function DesktopIcon({ title, icon: Icon, onOpen }: DesktopIconProps): React.JSX.Element;
export interface LockScreenProps {
    now: Date;
    onWake: () => void;
}
export declare function LockScreen({ now, onWake }: LockScreenProps): React.JSX.Element;

// ---------- Providers (additions) ----------

/** The two-letter tile that stands in for a provider. Never a vendor logo or colour. */
export declare function ProviderMono({ monogram, large }: {
    monogram: string;
    large?: boolean;
}): React.JSX.Element;
export interface ProviderStatusTagProps {
    kind: ProviderStatusKind;
    /** Overrides the default word, e.g. "Not set up" for a missing base URL. */
    word?: string;
}
/** A status dot that always comes with its word. */
export declare function ProviderStatusTag({ kind, word }: ProviderStatusTagProps): React.JSX.Element;
export interface ProviderBadgeProps {
    provider: Provider;
    /** Model id exactly as the provider spells it. */
    model?: string;
    status?: ProviderStatusKind;
    statusWord?: string;
}
/** Monogram, provider name, " · ", model id in mono. Every provider looks the same but for its letters. */
export declare function ProviderBadge({ provider, model, status, statusWord }: ProviderBadgeProps): React.JSX.Element;
export interface ProviderRowProps {
    provider: Provider & {
        /** "OpenAI-compatible", "Anthropic", "Gemini". */
        familyLabel: string;
        /** Server variable names, shown so whoever runs Helix knows what to set. Never values. */
        keyEnv: string;
        keyOptional?: boolean;
        baseUrlEnv?: string;
    };
    status: ProviderStatusKind;
    statusWord?: string;
}
/** One provider in Settings: monogram, name, the env var names, family, status. */
export declare function ProviderRow({ provider, status, statusWord }: ProviderRowProps): React.JSX.Element;
export interface ModelPickerProvider extends Provider {
    /** False adds " (not set up)" to its group and disables Load models. */
    configured: boolean;
    /** Known models with their effective price (yours, or the list price), or null. */
    models: {
        id: string;
        price: ModelPrice | null;
    }[];
}
export interface ModelChoice {
    provider: string;
    model: string;
}
export interface ModelPickerProps {
    providers: ModelPickerProvider[];
    value: ModelChoice;
    onChange: (value: ModelChoice) => void;
    /** Fetch the provider's model list; omit to hide the button. */
    onLoadModels?: () => void;
    loading?: boolean;
    loadError?: string | null;
    /** How many models the last load added. */
    loadedCount?: number;
}
/** Models grouped by provider, a free model id, and Load models. */
export declare function ModelPicker({ providers, value, onChange, onLoadModels, loading, loadError, loadedCount }: ModelPickerProps): React.JSX.Element;
export interface PriceEditorProps {
    model: string;
    /** The provider's list price, if Helix knows it. */
    listPrice: ModelPrice | null;
    /** Rates the user saved, if any. */
    override: ModelPrice | null;
    onSave: (price: ModelPrice) => void;
    /** Back to the list price, or no price. */
    onClear: () => void;
}
/** Rates per 1M tokens for the selected model; refills when the model or saved rates change. */
export declare function PriceEditor(props: PriceEditorProps): React.JSX.Element;

// ---------- Usage helpers ----------

/** One provider family's share of this device's calls. */
export interface FamilyUsage {
    family: ProviderFamily;
    /** "OpenAI-compatible", "Anthropic", "Google Gemini". */
    label: string;
    /** Fixed: 1 OpenAI-compatible, 2 Anthropic, 3 Gemini. */
    series: 1 | 2 | 3;
    calls: number;
    tokens: number;
    costUsd: number;
    /** Calls whose model had no price, so their cost is unknown. */
    unpricedCalls: number;
}
export interface DonutArc {
    series: 1 | 2 | 3;
    length: number;
    offset: number;
}
export declare const USAGE_FAMILIES: ReadonlyArray<Pick<FamilyUsage, "family" | "label" | "series">>;
/** Always all three families, in the fixed order, filling missing ones with zeros. */
export declare function completeUsage(rows: FamilyUsage[]): FamilyUsage[];
export declare function totalTokens(rows: FamilyUsage[]): number;
/** Arc lengths and offsets on a circle of the given circumference, with a gap between slices. */
export declare function donutArcs(rows: FamilyUsage[], circumference: number, gap?: number): DonutArc[];
export declare function sharePercent(row: FamilyUsage, total: number): string;
/** Money as Helix prints it: "$0.000412", "$0.0412", "$1.20"; "—" when unknown. */
export declare function formatUsd(n: number | null | undefined): string;
/** Token counts: "812", "4.1K", "48K", "1.2M". */
export declare function formatCompact(n: number | null | undefined): string;
/** Spend for one family: "—" with no calls, "pricing not set" if none were priced, "+" if some weren't. */
export declare function familySpend(row: FamilyUsage): string;
/** The ring's accessible label. */
export declare function usageSummary(rows: FamilyUsage[]): string;

// ---------- Usage donut (addition) ----------

export interface UsageDonutProps {
    /** Per-family usage. Missing families are shown at 0%: all three are always listed. */
    rows: FamilyUsage[];
    /** 88px for the docked widget; 112px (default) for the tray flyout. */
    compact?: boolean;
}
/** Donut plus legend. Spend lives in UsageTable and the widget footer, never in the legend. */
export declare function UsageDonut({ rows, compact }: UsageDonutProps): React.JSX.Element;
/** The 22px ring for the taskbar tray. */
export declare function UsageRing({ rows }: {
    rows: FamilyUsage[];
}): React.JSX.Element;
/** Calls, tokens and spend per family, for the tray flyout. */
export declare function UsageTable({ rows }: {
    rows: FamilyUsage[];
}): React.JSX.Element;
export interface UsageWidgetProps {
    rows: FamilyUsage[];
    /** Positioning for the dock (top-right of the desktop from 1024px up). */
    className?: string;
}
/** The docked desktop widget: title, the compact donut and a calls · spend footer. */
export declare function UsageWidget({ rows, className }: UsageWidgetProps): React.JSX.Element;

// ---------- Theme switch (addition) ----------

export interface ThemeSwitchProps {
    value: ThemePreference;
    onChange: (value: ThemePreference) => void;
}
/** System / Light / Dark, as a radio group. Pair it with useApplyTheme(value). */
export declare function ThemeSwitch({ value, onChange }: ThemeSwitchProps): React.JSX.Element;

// ---------- Theme helpers ----------

/** Browser-chrome colour for each theme: color-dusk, the page ground. */
export declare const THEME_COLOR: Record<ResolvedTheme, string>;
export declare const THEME_OPTIONS: ReadonlyArray<{
    id: ThemePreference;
    label: string;
}>;
export declare function resolveTheme(pref: ThemePreference, systemDark: boolean): ResolvedTheme;
/** Sets data-theme and color-scheme on <html> and updates <meta name="theme-color">. */
export declare function applyTheme(theme: ResolvedTheme): void;
/**
 * An inline script for <head> that applies the saved preference before first paint, so a
 * reload never flashes the other theme. It reads a plain "system" | "light" | "dark" string
 * from localStorage under `storageKey`.
 */
export declare function themeBootScript(storageKey?: string): string;
/** Applies a preference and, for "system", keeps following the device setting. */
export declare function useApplyTheme(pref: ThemePreference): void;

// ---------- Glyphs ----------

/** The few Lucide glyphs the chrome needs, inlined so the package has no icon dependency. */
type GlyphProps = {
    className?: string;
};
export declare function MinusGlyph({ className }: GlyphProps): React.JSX.Element;
export declare function SquareGlyph({ className }: GlyphProps): React.JSX.Element;
export declare function XGlyph({ className }: GlyphProps): React.JSX.Element;
export declare function SearchGlyph({ className }: GlyphProps): React.JSX.Element;
export declare function PowerGlyph({ className }: GlyphProps): React.JSX.Element;
/** The Helix mark: a rounded square holding two wave strands, the back one at 45%. */
export declare function HelixMark({ className }: GlyphProps): React.JSX.Element;
