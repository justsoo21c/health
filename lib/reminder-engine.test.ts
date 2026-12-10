import { beforeEach, describe, expect, test, vi } from "vitest";

import { createReminderEngine, type StretchNotificationOptions } from "@/lib/reminder-engine";
import { loadSkip } from "@/lib/settings";

const hours = { start: 510, end: 1050 };
const settings = { ...hours, duration: 10, interval: 30 };
const noHolidays = () => null;
const at = (h: number, m = 0, s = 0, day = 10) => new Date(2026, 11, day, h, m, s);

class FakeNotification {
  static permission: NotificationPermission = "granted";
  static created: FakeNotification[] = [];
  onclick: (() => void) | null = null;
  closed = false;
  constructor(
    public title: string,
    public options: NotificationOptions,
  ) {
    FakeNotification.created.push(this);
  }
  close() {
    this.closed = true;
  }
}

function makeEngine(random = () => 0) {
  const onSkip = vi.fn();
  const engine = createReminderEngine({
    storage: localStorage,
    notification: FakeNotification as unknown as typeof Notification,
    getImage: async (id) => `data:image/png;base64,${id}`,
    random,
    onSkip,
  });
  return { engine, onSkip };
}

beforeEach(() => {
  localStorage.clear();
  FakeNotification.created = [];
  FakeNotification.permission = "granted";
});

describe("알림 띄우기", () => {
  test("알림 시각이 되면 동작 이름, 설명, 그림이 담긴 알림을 띄운다", async () => {
    const { engine } = makeEngine();
    await engine.tick(at(10, 30), settings, noHolidays);

    expect(FakeNotification.created).toHaveLength(1);
    const n = FakeNotification.created[0];
    expect(n.title).toBe("목 옆으로 기울이기");
    expect(n.options.body).toBe("한 손으로 머리를 감싸 반대쪽으로 천천히 당겨요. 10초 유지");
    expect((n.options as StretchNotificationOptions).image).toBe("data:image/png;base64,neck-tilt");
    expect(n.options.requireInteraction).toBe(true);
  });

  test("표시 시간 설정이 설명 끝의 유지 시간에 반영된다", async () => {
    const { engine } = makeEngine();
    await engine.tick(at(10, 30), { ...settings, duration: 15 }, noHolidays);
    expect(FakeNotification.created[0].options.body).toMatch(/ 15초 유지$/);
  });

  test("같은 알림 시각에는 한 번만 띄운다", async () => {
    const { engine } = makeEngine();
    await engine.tick(at(10, 30), settings, noHolidays);
    await engine.tick(at(10, 30, 1), settings, noHolidays);
    await engine.tick(at(10, 30, 30), settings, noHolidays);
    expect(FakeNotification.created).toHaveLength(1);
  });

  test("창이 둘 열려 있어도 같은 알림 시각에는 한 번만 띄운다", async () => {
    const a = makeEngine();
    const b = makeEngine();
    await a.engine.tick(at(10, 30), settings, noHolidays);
    await b.engine.tick(at(10, 30, 1), settings, noHolidays);
    expect(FakeNotification.created).toHaveLength(1);
  });

  test("권한이 허용되지 않았으면 알림을 보내지 않는다", async () => {
    const { engine } = makeEngine();
    for (const permission of ["default", "denied"] as const) {
      FakeNotification.permission = permission;
      await engine.tick(at(10, 30), settings, noHolidays);
    }
    expect(FakeNotification.created).toHaveLength(0);
  });

  test("알림 시각이 아니거나 지난 시각이면 띄우지 않는다", async () => {
    const { engine } = makeEngine();
    await engine.tick(at(10, 15), settings, noHolidays);
    await engine.tick(at(10, 40), settings, noHolidays);
    expect(FakeNotification.created).toHaveLength(0);
  });

  test("같은 동작이 두 번 연속으로 뜨지 않는다", async () => {
    const { engine } = makeEngine(() => 0);
    await engine.tick(at(10, 0), settings, noHolidays);
    await engine.tick(at(10, 30), settings, noHolidays);
    expect(FakeNotification.created[0].title).not.toBe(FakeNotification.created[1].title);
  });

  test("그림을 만들지 못해도 그림 없이 알림은 띄운다", async () => {
    const engine = createReminderEngine({
      storage: localStorage,
      notification: FakeNotification as unknown as typeof Notification,
      getImage: async () => undefined,
      onSkip: () => {},
    });
    await engine.tick(at(10, 30), settings, noHolidays);
    expect(FakeNotification.created).toHaveLength(1);
    expect((FakeNotification.created[0].options as StretchNotificationOptions).image).toBeUndefined();
  });
});

describe("저절로 닫기", () => {
  test("표시 시간이 지나면 사용자가 아무것도 하지 않아도 닫는다", async () => {
    const { engine } = makeEngine();
    await engine.tick(at(10, 30), settings, noHolidays);
    const n = FakeNotification.created[0];

    await engine.tick(at(10, 30, 9), settings, noHolidays);
    expect(n.closed).toBe(false);
    await engine.tick(at(10, 30, 10), settings, noHolidays);
    expect(n.closed).toBe(true);
  });

  test("표시 시간을 바꾸면 다음 알림부터 새 시간에 닫힌다", async () => {
    const { engine } = makeEngine();
    await engine.tick(at(10, 30), { ...settings, duration: 30 }, noHolidays);
    const n = FakeNotification.created[0];
    // 뜬 뒤 설정을 5초로 바꿔도 이미 뜬 알림은 뜰 때의 표시 시간을 따른다
    await engine.tick(at(10, 30, 6), { ...settings, duration: 5 }, noHolidays);
    expect(n.closed).toBe(false);
    await engine.tick(at(10, 30, 30), { ...settings, duration: 5 }, noHolidays);
    expect(n.closed).toBe(true);
  });
});

describe("누르면 닫고 1시간 쉬기", () => {
  test("누르면 닫히고 그 시각부터 60분 안의 알림 시각은 건너뛴다", async () => {
    const { engine, onSkip } = makeEngine();
    await engine.tick(at(10, 30), settings, noHolidays);
    const n = FakeNotification.created[0];

    n.onclick?.();
    expect(n.closed).toBe(true);
    expect(onSkip).toHaveBeenCalledTimes(1);
    expect(loadSkip(localStorage)).toEqual({
      from: at(10, 30).getTime(),
      until: at(11, 30).getTime(),
    });

    await engine.tick(at(11, 0), settings, noHolidays);
    expect(FakeNotification.created).toHaveLength(1);
    await engine.tick(at(11, 30), settings, noHolidays);
    expect(FakeNotification.created).toHaveLength(2);
  });

  test("다른 창에서 누른 쉬기도 따른다", async () => {
    const a = makeEngine();
    const b = makeEngine();
    await a.engine.tick(at(10, 30), settings, noHolidays);
    FakeNotification.created[0].onclick?.();
    await b.engine.tick(at(11, 0), settings, noHolidays);
    expect(FakeNotification.created).toHaveLength(1);
  });
});

describe("알림을 만들 수 없을 때", () => {
  test("브라우저가 알림 생성을 거부해도 오류를 던지지 않고 다음 알림 시각에 다시 시도한다", async () => {
    let attempts = 0;
    class Throwing extends FakeNotification {
      constructor(title: string, options: NotificationOptions) {
        attempts++;
        if (attempts === 1) throw new TypeError("Illegal constructor");
        super(title, options);
      }
    }
    const engine = createReminderEngine({
      storage: localStorage,
      notification: Throwing as unknown as typeof Notification,
      getImage: async () => undefined,
      onSkip: () => {},
    });
    await expect(engine.tick(at(10, 30), settings, noHolidays)).resolves.toBeUndefined();
    await engine.tick(at(10, 30, 1), settings, noHolidays);
    expect(FakeNotification.created).toHaveLength(0);
    await engine.tick(at(11, 0), settings, noHolidays);
    expect(FakeNotification.created).toHaveLength(1);
  });
});

describe("창이 닫힐 때", () => {
  test("열려 있는 알림을 함께 닫아 화면에 남지 않게 한다", async () => {
    const { engine } = makeEngine();
    await engine.tick(at(10, 30), settings, noHolidays);
    const n = FakeNotification.created[0];
    expect(n.closed).toBe(false);
    engine.dispose();
    expect(n.closed).toBe(true);
  });
});
