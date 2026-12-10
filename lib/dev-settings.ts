/** 개발 환경에서만 쓰는 확인용 설정. 운영 빌드에서는 화면에도, 알림 계산에도 나타나지 않는다. */

export const DEV_KEY = "stretch-reminder:dev";
/** 0은 사용하지 않음이다. */
export const DEV_STEP_OPTIONS = [0, 1, 2, 5] as const;

export type DevSettings = { step: number; ignoreDays: boolean };
export const DEFAULT_DEV_SETTINGS: DevSettings = { step: 0, ignoreDays: false };

export const isDevMode = (): boolean => process.env.NODE_ENV !== "production";

export function parseDevSettings(raw: string | null): DevSettings {
  if (!raw) return DEFAULT_DEV_SETTINGS;
  try {
    const v = JSON.parse(raw) as Partial<DevSettings> | null;
    const step = (DEV_STEP_OPTIONS as readonly number[]).includes(v?.step as number)
      ? (v!.step as number)
      : DEFAULT_DEV_SETTINGS.step;
    return { step, ignoreDays: v?.ignoreDays === true };
  } catch {
    return DEFAULT_DEV_SETTINGS;
  }
}

export function saveDevSettings(storage: Storage, next: DevSettings): void {
  storage.setItem(DEV_KEY, JSON.stringify(next));
}

/** 운영 빌드에서는 항상 빈 값을 주어, 저장된 개발 설정이 있어도 무시한다. */
export function scheduleOverrides(dev: DevSettings): { interval?: number; ignoreDays?: boolean } {
  if (!isDevMode()) return {};
  return { ...(dev.step > 0 && { interval: dev.step }), ignoreDays: dev.ignoreDays };
}
