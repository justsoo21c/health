/** 개발 환경에서만 쓰는 확인용 설정. 운영 빌드에서는 화면에도, 알림 계산에도 나타나지 않는다. */

export const DEV_KEY = "stretch-reminder:dev";
export const DEV_STEP_OPTIONS = [1, 2, 5, 10, 15, 30] as const;

export type DevSettings = { step: number; ignoreDays: boolean };
export const DEFAULT_DEV_SETTINGS: DevSettings = { step: 30, ignoreDays: false };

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
export function scheduleOverrides(dev: DevSettings): { step?: number; ignoreDays?: boolean } {
  if (!isDevMode()) return {};
  return { step: dev.step, ignoreDays: dev.ignoreDays };
}
