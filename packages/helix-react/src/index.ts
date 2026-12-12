// @helix/react — React components for the Helix design system.
// Load @helix/css/tokens.css and @helix/css/helix.css once, at the app root.

export {
  AppHeader,
  Bar,
  Button,
  ChartFrame,
  Field,
  KvPageMap,
  Legend,
  Note,
  Section,
  SelectField,
  StreamPanel,
  SuiteRow,
  Tile,
} from "./primitives";
export type {
  AppHeaderProps,
  BarProps,
  ButtonProps,
  ChartFrameProps,
  FieldProps,
  KvPageMapProps,
  LegendProps,
  NoteProps,
  SectionProps,
  SelectFieldProps,
  StreamPanelProps,
  SuiteRowProps,
  TileProps,
} from "./primitives";

export { DesktopIcon, Flyout, LockScreen, StartMenu, Taskbar, Window } from "./shell";
export type {
  DesktopIconProps,
  FlyoutProps,
  LockScreenProps,
  StartMenuApp,
  StartMenuProps,
  TaskbarApp,
  TaskbarProps,
  WindowProps,
} from "./shell";

export {
  ModelPicker,
  PriceEditor,
  ProviderBadge,
  ProviderMono,
  ProviderRow,
  ProviderStatusTag,
} from "./providers";
export type {
  ModelChoice,
  ModelPickerProps,
  ModelPickerProvider,
  PriceEditorProps,
  ProviderBadgeProps,
  ProviderRowProps,
  ProviderStatusTagProps,
} from "./providers";

export { UsageDonut, UsageRing, UsageTable, UsageWidget } from "./UsageDonut";
export type { UsageDonutProps, UsageWidgetProps } from "./UsageDonut";
export {
  USAGE_FAMILIES,
  completeUsage,
  donutArcs,
  familySpend,
  formatCompact,
  formatUsd,
  totalTokens,
  usageSummary,
} from "./usage";
export type { DonutArc, FamilyUsage } from "./usage";

export { ThemeSwitch } from "./ThemeSwitch";
export type { ThemeSwitchProps } from "./ThemeSwitch";
export {
  THEME_COLOR,
  THEME_OPTIONS,
  applyTheme,
  resolveTheme,
  themeBootScript,
  useApplyTheme,
} from "./theme";

export { HelixMark } from "./glyphs";
export type {
  IconComponent,
  ModelPrice,
  Provider,
  ProviderFamily,
  ProviderStatusKind,
  ResolvedTheme,
  SeriesSlot,
  ThemePreference,
} from "./types";
