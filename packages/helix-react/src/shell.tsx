import { useState } from "react";
import type * as React from "react";
import { cx } from "./cx";
import { HelixMark, MinusGlyph, PowerGlyph, SearchGlyph, SquareGlyph, XGlyph } from "./glyphs";
import type { IconComponent } from "./types";
import { UsageRing } from "./UsageDonut";
import type { FamilyUsage } from "./usage";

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

export function Window({
  title,
  icon: Icon,
  focused,
  maximized,
  onMinimize,
  onMaximize,
  onClose,
  style,
  onBarPointerDown,
  children,
}: WindowProps) {
  return (
    <article
      className={cx("hx-window", focused && "is-focused", maximized && "hx-window--max")}
      style={style}
      aria-label={title}
    >
      <header
        className="hx-window__bar"
        onPointerDown={onBarPointerDown}
        onDoubleClick={onMaximize}
      >
        <div className="hx-window__title">
          <Icon className="hx-icon hx-icon--sm" strokeWidth={1.75} aria-hidden />
          <span>{title}</span>
        </div>
        <div className="hx-window__captions">
          <button type="button" className="hx-caption" aria-label="Minimize" onClick={onMinimize}>
            <MinusGlyph className="hx-icon hx-icon--sm" />
          </button>
          <button
            type="button"
            className="hx-caption"
            aria-label={maximized ? "Restore" : "Maximize"}
            onClick={onMaximize}
          >
            <SquareGlyph className="hx-icon" />
          </button>
          <button
            type="button"
            className="hx-caption hx-caption--close"
            aria-label="Close"
            onClick={onClose}
          >
            <XGlyph className="hx-icon hx-icon--sm" />
          </button>
        </div>
      </header>
      <div className="hx-window__body hx-scroll">{children}</div>
    </article>
  );
}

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

export function Taskbar({
  apps,
  onApp,
  startOpen,
  onStart,
  onSearch,
  usage,
  readout,
  readoutSub,
  trayOpen,
  onTray,
  now,
  clockOpen,
  onClock,
}: TaskbarProps) {
  return (
    <div className="hx-taskbar" role="toolbar" aria-label="Taskbar">
      <button
        type="button"
        className={cx("hx-tb-btn", startOpen && "is-open")}
        aria-label="Start"
        aria-expanded={startOpen}
        onClick={onStart}
      >
        <HelixMark className="hx-icon--lg" />
      </button>
      {onSearch ? (
        <button
          type="button"
          className="hx-tb-btn hx-tb-btn--muted"
          aria-label="Search"
          onClick={onSearch}
        >
          <SearchGlyph className="hx-icon" />
        </button>
      ) : null}
      <div className="hx-tb-sep" aria-hidden />
      {apps.map(({ id, title, icon: Icon, running, focused }) => (
        <button
          key={id}
          type="button"
          className={cx("hx-tb-btn", focused && "is-focused")}
          title={title}
          aria-label={title}
          aria-pressed={focused}
          onClick={() => onApp?.(id)}
        >
          <Icon className="hx-icon" strokeWidth={1.75} aria-hidden />
          {running ? <span className="hx-tb-btn__dot" aria-hidden /> : null}
        </button>
      ))}
      <div className="hx-tb-tray">
        <button
          type="button"
          className={cx("hx-tb-readout", "hx-tb-readout--usage", trayOpen && "is-open")}
          aria-label={usage ? "Provider usage and system status" : "System status"}
          aria-expanded={trayOpen}
          onClick={onTray}
        >
          {usage ? <UsageRing rows={usage} /> : null}
          <span>
            <span className="hx-tb-readout__top" style={{ display: "block" }}>
              {readout}
            </span>
            <span className="hx-tb-readout__sub" style={{ display: "block" }}>
              {readoutSub}
            </span>
          </span>
        </button>
        <button
          type="button"
          className={cx("hx-tb-readout", "hx-tb-readout--clock", clockOpen && "is-open")}
          aria-expanded={clockOpen}
          onClick={onClock}
        >
          <span className="hx-tb-readout__top" style={{ display: "block" }}>
            {now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
          </span>
          <span className="hx-tb-readout__sub" style={{ display: "block" }}>
            {now.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
          </span>
        </button>
      </div>
    </div>
  );
}

export interface FlyoutProps {
  /** 352px instead of 256px: the tray flyout. */
  wide?: boolean;
  label?: string;
  children: React.ReactNode;
}

export function Flyout({ wide, label, children }: FlyoutProps) {
  return (
    <div className={cx("hx-flyout", wide && "hx-flyout--wide")} role="dialog" aria-label={label}>
      {children}
    </div>
  );
}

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

export function StartMenu({ apps, onOpen, onSleep }: StartMenuProps) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q ? apps.filter((a) => `${a.title} ${a.hint}`.toLowerCase().includes(q)) : apps;
  return (
    <div className="hx-start" role="dialog" aria-label="Start">
      <label className="hx-search">
        <SearchGlyph className="hx-icon" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search apps"
          aria-label="Search apps"
          autoFocus
        />
      </label>
      <p className="hx-overline">Pinned</p>
      {shown.length ? (
        <div className="hx-start__grid">
          {shown.map(({ id, title, icon: Icon }) => (
            <button key={id} type="button" className="hx-start__item" onClick={() => onOpen(id)}>
              <span className="hx-icontile">
                <Icon className="hx-icon hx-icon--lg" strokeWidth={1.6} aria-hidden />
              </span>
              {title}
            </button>
          ))}
        </div>
      ) : (
        <p className="hx-empty">No matching apps</p>
      )}
      <div className="hx-start__foot">
        <span className="hx-start__name">Helix</span>
        <button type="button" className="hx-iconbtn" aria-label="Sleep" onClick={onSleep}>
          <PowerGlyph className="hx-icon" />
        </button>
      </div>
    </div>
  );
}

export interface DesktopIconProps {
  title: string;
  icon: IconComponent;
  onOpen: () => void;
}

export function DesktopIcon({ title, icon: Icon, onOpen }: DesktopIconProps) {
  return (
    <button type="button" className="hx-deskicon" onClick={onOpen}>
      <span className="hx-deskicon__tile">
        <Icon className="hx-icon hx-icon--lg" strokeWidth={1.6} aria-hidden />
      </span>
      <span className="hx-deskicon__label">{title}</span>
    </button>
  );
}

export interface LockScreenProps {
  now: Date;
  onWake: () => void;
}

export function LockScreen({ now, onWake }: LockScreenProps) {
  return (
    <button type="button" className="hx-lock" onClick={onWake}>
      <div className="hx-lock__clock">
        {now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
      </div>
      <div className="hx-lock__hint">Click to wake Helix</div>
    </button>
  );
}
