import { useEffect, useState } from "react";
import { APPS } from "./apps-meta";
import { StartMenu } from "./StartMenu";
import { Taskbar } from "./Taskbar";
import { WindowFrame } from "./Window";
import { UsageDonut } from "@/components/usage/UsageDonut";
import { sampleHost } from "@/lib/host-metrics";
import { useDesk } from "@/lib/store";
import { useThemeSync } from "@/lib/use-theme-sync";
import { usageByFamily } from "@/lib/usage";
import { cn, fmtUsd } from "@/lib/utils";

export function Desktop() {
  const windows = useDesk((s) => s.windows);
  const startOpen = useDesk((s) => s.startOpen);
  const asleep = useDesk((s) => s.asleep);
  const setStart = useDesk((s) => s.setStart);
  const setFlyout = useDesk((s) => s.setFlyout);
  const setAsleep = useDesk((s) => s.setAsleep);
  const openApp = useDesk((s) => s.openApp);
  const setHost = useDesk((s) => s.setHost);
  const [now, setNow] = useState(() => new Date());
  const hasOpen = windows.some((w) => !w.minimized);
  useThemeSync();

  useEffect(() => {
    void useDesk.persist.rehydrate();
    const tick = window.setInterval(() => setNow(new Date()), 1000);
    let live = true;
    const hostTick = window.setInterval(() => {
      void sampleHost().then((h) => {
        if (live) setHost(h);
      });
    }, 2000);
    void sampleHost().then((h) => {
      if (live) setHost(h);
    });
    return () => {
      live = false;
      window.clearInterval(tick);
      window.clearInterval(hostTick);
    };
  }, [setHost]);

  return (
    <div
      className="relative h-dvh w-full overflow-hidden bg-dusk text-ink"
      data-open={hasOpen ? "1" : "0"}
    >
      <h1 className="sr-only">Helix LLM desktop</h1>
      <img
        src="/wallpaper.jpg"
        alt=""
        className="absolute inset-0 size-full object-cover"
        crossOrigin="anonymous"
      />
      <div className="absolute inset-0 bg-scrim/30" />

      <div
        data-desktop
        className="absolute inset-0 bottom-16"
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) {
            setStart(false);
            setFlyout("none");
          }
        }}
      >
        <nav
          className={cn(
            "desk-icons absolute top-3 left-2 z-10 flex flex-col gap-1 p-1",
            "max-tab:inset-x-2 max-tab:grid max-tab:grid-cols-3 max-tab:gap-2",
            hasOpen && "max-tab:hidden",
          )}
          aria-label="Desktop"
        >
          {APPS.filter((a) => a.desktop).map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => openApp(app.id)}
              className="flex w-20 flex-col items-center gap-1 rounded-sm px-1 py-2 text-on-photo hover:bg-on-photo/10 max-tab:w-auto"
            >
              <span className="flex size-11 items-center justify-center rounded-sm bg-mica/80 text-ink shadow-[var(--shadow-icon)] backdrop-blur-md">
                <app.icon className="size-5" strokeWidth={1.6} />
              </span>
              <span className="line-clamp-2 text-center text-xs font-medium leading-tight drop-shadow-[0_1px_2px_rgb(0_0_0/0.8)]">
                {app.title}
              </span>
            </button>
          ))}
        </nav>

        <UsageWidget />

        {/* Windows live in the work area; from lg up it stops short of the docked usage widget. */}
        <div
          data-workarea
          className="pointer-events-none absolute inset-0 overflow-hidden lg:right-[19.5rem]"
        >
          {windows.map((win) => (
            <WindowFrame key={win.id} win={win} />
          ))}
        </div>
      </div>

      {startOpen ? (
        <>
          <button
            type="button"
            aria-label="Dismiss Start"
            className="absolute inset-0 z-30 cursor-default"
            onClick={() => setStart(false)}
          />
          <StartMenu />
        </>
      ) : null}

      <Taskbar now={now} />

      {asleep ? (
        <button
          type="button"
          className="absolute inset-0 z-50 flex flex-col items-center justify-end bg-scrim/55 pb-24 text-center text-on-photo backdrop-blur-[2px]"
          onClick={() => setAsleep(false)}
        >
          <div className="font-mono text-6xl tabular tracking-tight drop-shadow-[0_2px_12px_rgb(0_0_0/0.6)]">
            {now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
          </div>
          <div className="mt-2 text-sm text-on-photo/80">Click to wake Helix</div>
        </button>
      ) : null}
    </div>
  );
}

/** Pinned to the desktop: token share across all three provider families. */
function UsageWidget() {
  const usage = useDesk((s) => s.usage);
  const rows = usageByFamily(usage);
  const calls = rows.reduce((a, r) => a + r.calls, 0);
  const spend = rows.reduce((a, r) => a + r.costUsd, 0);
  const unpriced = rows.reduce((a, r) => a + r.unpricedCalls, 0);
  return (
    <section
      aria-label="Provider usage"
      className="absolute top-3 right-3 z-10 hidden w-72 rounded-md bg-mica/85 p-3 text-ink shadow-[var(--shadow-window)] backdrop-blur-md lg:block"
    >
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-medium">Provider usage</h2>
        <span className="text-xs text-faint">tokens, this device</span>
      </div>
      <UsageDonut compact />
      <p className="mt-2 font-mono text-xs tabular text-muted">
        {calls} calls · {calls === unpriced ? "spend —" : `${fmtUsd(spend)}${unpriced ? "+" : ""}`}
      </p>
    </section>
  );
}
