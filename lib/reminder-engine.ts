import { moveDescription, pickMove } from "@/lib/moves";
import { dueSlot, skipAfterClick, type HolidayLookup, type Hours } from "@/lib/schedule";
import {
  loadLastFired,
  loadLastMove,
  loadSkip,
  saveLastFired,
  saveLastMove,
  saveSkip,
  type Settings,
} from "@/lib/settings";

/** 설정에 개발 확인용 간격이 덧붙을 수 있다. */
export type ScheduleSettings = Settings & Partial<Pick<Hours, "step" | "ignoreDays">>;

/** 예정 시각보다 이만큼까지 늦게 알려도 된다. 그보다 늦으면 건너뛴다. */
export const GRACE_MS = 90_000;

/** `image`는 Chrome·Edge가 받는 확장 옵션이라 DOM 타입에 없다. */
export type StretchNotificationOptions = NotificationOptions & { image?: string };

export type ReminderEngine = {
  /** 1초마다 부른다. 알릴 시각이면 알림을 띄우고, 표시 시간이 지난 알림은 닫는다. */
  tick(now: Date, settings: ScheduleSettings, holidays: HolidayLookup): Promise<void>;
  /** 창이 닫힐 때 열려 있는 알림을 함께 닫는다. 닫지 않으면 알림이 계속 남는다. */
  dispose(): void;
};

export type EngineDeps = {
  storage: Storage;
  notification: typeof Notification;
  getImage: (moveId: string) => Promise<string | undefined>;
  random?: () => number;
  /** 알림을 눌러 쉬기가 시작되었을 때 */
  onSkip: () => void;
};

export function createReminderEngine(deps: EngineDeps): ReminderEngine {
  const { storage, notification, getImage, onSkip } = deps;
  let open: { notification: Notification; closeAt: number } | null = null;

  async function show(slot: Date, now: Date, settings: ScheduleSettings) {
    const move = pickMove(loadLastMove(storage), deps.random);
    saveLastMove(storage, move.id);
    const image = await getImage(move.id);

    // 같은 알림 시각의 알림은 태그가 같아 창이 둘이어도 하나로 합쳐진다.
    const options: StretchNotificationOptions = {
      body: moveDescription(move, settings.duration),
      image,
      tag: `stretch-${slot.getTime()}`,
      requireInteraction: true,
    };
    const n = new notification(move.name, options);
    n.onclick = () => {
      n.close();
      saveSkip(storage, skipAfterClick(slot));
      onSkip();
    };
    open = { notification: n, closeAt: now.getTime() + settings.duration * 1000 };
  }

  return {
    dispose() {
      open?.notification.close();
      open = null;
    },
    async tick(now, settings, holidays) {
      if (open && now.getTime() >= open.closeAt) {
        open.notification.close();
        open = null;
      }
      if (notification.permission !== "granted") return;

      const slot = dueSlot(now, settings, holidays, loadSkip(storage), loadLastFired(storage), GRACE_MS);
      if (!slot) return;
      // 그림을 만드는 동안 다음 tick이 같은 알림을 또 띄우지 않도록 먼저 기록한다.
      saveLastFired(storage, slot.getTime());
      try {
        await show(slot, now, settings);
      } catch {
        // 알림을 만들 수 없는 환경이다. 같은 시각을 다시 시도하지 않고 다음 알림 시각을 기다린다.
      }
    },
  };
}

