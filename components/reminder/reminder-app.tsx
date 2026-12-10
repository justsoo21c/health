"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { DevCard } from "@/components/reminder/dev-card";
import { DurationCard } from "@/components/reminder/duration-card";
import { InstallCard } from "@/components/reminder/install-card";
import { IntervalCard } from "@/components/reminder/interval-card";
import { StatusCard, type Permission } from "@/components/reminder/status-card";
import { WorkHoursCard } from "@/components/reminder/work-hours-card";
import { useInstallPrompt } from "@/hooks/use-install-prompt";
import { useDevSettings } from "@/hooks/use-dev-settings";
import { useSettings, useSkip } from "@/hooks/use-settings";
import { notifyStoredChange } from "@/hooks/use-stored-value";
import { useTicker } from "@/hooks/use-ticker";
import { getArtImage } from "@/lib/art-image";
import { isDevMode, scheduleOverrides } from "@/lib/dev-settings";
import { loadHolidayLookup } from "@/lib/holidays";
import { createReminderEngine, type ReminderEngine } from "@/lib/reminder-engine";
import { planFor, type HolidayLookup } from "@/lib/schedule";

function readPermission(): Permission {
  return typeof Notification === "undefined" ? "unsupported" : Notification.permission;
}

export function ReminderApp() {
  const [settings, setSettings] = useSettings();
  const [dev, setDev] = useDevSettings();
  const skip = useSkip();
  const schedule = useMemo(() => ({ ...settings, ...scheduleOverrides(dev) }), [settings, dev]);
  // 설치 제안은 화면이 준비되기 전에도 올 수 있어, 화면 맨 위에서 먼저 받아 둔다.
  const { installed, canInstall, install } = useInstallPrompt();
  const [now, setNow] = useState<Date | null>(null);
  const [permission, setPermission] = useState<Permission | null>(null);
  const [holidays, setHolidays] = useState<{ years: string; lookup: HolidayLookup } | null>(null);

  // 다음 근무일이 해를 넘길 수 있어 올해와 내년을 함께 불러온다.
  const year = now?.getFullYear();
  useEffect(() => {
    if (year == null) return;
    let cancelled = false;
    loadHolidayLookup([year, year + 1]).then((lookup) => {
      if (!cancelled) setHolidays({ years: `${year}`, lookup });
    });
    return () => {
      cancelled = true;
    };
  }, [year]);

  const engine = useRef<ReminderEngine | null>(null);
  const latest = useRef({ settings: schedule, lookup: holidays?.lookup });
  useEffect(() => {
    latest.current = { settings: schedule, lookup: holidays?.lookup };
  });

  useTicker(() => {
    const current = new Date();
    setNow(current);
    setPermission(readPermission());
    const { settings: s, lookup } = latest.current;
    if (!lookup || typeof Notification === "undefined") return;
    engine.current ??= createReminderEngine({
      storage: localStorage,
      notification: Notification,
      getImage: getArtImage,
      onSkip: notifyStoredChange,
    });
    void engine.current.tick(current, s, lookup);
  });

  useEffect(() => {
    const closeOpenNotification = () => engine.current?.dispose();
    window.addEventListener("pagehide", closeOpenNotification);
    return () => window.removeEventListener("pagehide", closeOpenNotification);
  }, []);

  const allow = useCallback(async () => {
    if (typeof Notification === "undefined") return;
    await Notification.requestPermission();
    setPermission(readPermission());
  }, []);

  const ready = now != null && permission != null && holidays != null;
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 py-10">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">스트레칭 알림</h1>
        <p className="text-muted-foreground">
          평일 업무 시간에 정해 둔 간격마다, 앉은 자리에서 따라 할 스트레칭 하나를 알림으로 보내 드려요.
        </p>
      </header>
      {ready && (
        <>
          <StatusCard
            now={now}
            plan={planFor(now, schedule, holidays.lookup, skip)}
            permission={permission}
            duration={settings.duration}
            onAllow={allow}
          />
          <WorkHoursCard settings={settings} onChange={setSettings} />
          <IntervalCard settings={settings} onChange={setSettings} />
          <DurationCard settings={settings} onChange={setSettings} />
          {isDevMode() && <DevCard dev={dev} onChange={setDev} />}
          <InstallCard installed={installed} canInstall={canInstall} onInstall={install} />
        </>
      )}
    </div>
  );
}
