import { expect, test, type Page } from "@playwright/test";

import { MOVES } from "../lib/moves";

type Recorded = {
  title: string;
  body?: string;
  image?: string;
  tag?: string;
  requireInteraction?: boolean;
  closed: boolean;
};

declare global {
  interface Window {
    __notes: (Recorded & { onclick: (() => void) | null })[];
  }
}

/** 실제 OS 알림은 볼 수 없으므로, Notification 생성자를 기록용으로 바꿔 끼운다. */
async function stubNotification(page: Page, permission: NotificationPermission) {
  await page.addInitScript((initial) => {
    window.__notes = [];
    let current = initial;
    class FakeNotification {
      static get permission() {
        return current;
      }
      static async requestPermission() {
        current = "granted";
        return current;
      }
      onclick: (() => void) | null = null;
      closed = false;
      title: string;
      body?: string;
      image?: string;
      tag?: string;
      requireInteraction?: boolean;
      constructor(title: string, options: NotificationOptions & { image?: string } = {}) {
        this.title = title;
        this.body = options.body;
        this.image = options.image;
        this.tag = options.tag;
        this.requireInteraction = options.requireInteraction;
        window.__notes.push(this);
      }
      close() {
        this.closed = true;
      }
    }
    Object.defineProperty(window, "Notification", { value: FakeNotification, configurable: true });
  }, permission);
}

/** PC 시계를 고정하고, 지정한 시각부터 시작한다. */
async function startAt(page: Page, iso: string) {
  await page.clock.install({ time: new Date(iso) });
  await page.goto("/");
}

const noteCount = (page: Page) => page.evaluate(() => window.__notes.length);

test.describe("알림", () => {
  test("10:30이 되면 동작 알림이 뜨고, 표시 시간(10초)이 지나면 저절로 닫힌다", async ({ page }) => {
    await stubNotification(page, "granted");
    await startAt(page, "2026-12-10T10:29:56");
    await expect(page.getByText("알림 켜짐")).toBeVisible();
    expect(await noteCount(page)).toBe(0);

    await page.clock.runFor(5_000);
    await expect.poll(() => noteCount(page)).toBe(1);

    const note = await page.evaluate(() => {
      const n = window.__notes[0];
      return { title: n.title, body: n.body, image: n.image, requireInteraction: n.requireInteraction };
    });
    const move = MOVES.find((m) => m.name === note.title);
    expect(move).toBeTruthy();
    expect(note.body).toBe(`${move!.text} 10초 유지`);
    expect(note.requireInteraction).toBe(true);

    // 알림 그림: 2:1 PNG, 알림 폭 364px의 2배 해상도
    expect(note.image).toMatch(/^data:image\/png;base64,/);
    const size = await page.evaluate(
      (src) =>
        new Promise<{ w: number; h: number }>((resolve) => {
          const img = new Image();
          img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
          img.src = src!;
        }),
      note.image,
    );
    expect(size).toEqual({ w: 728, h: 360 });

    expect(await page.evaluate(() => window.__notes[0].closed)).toBe(false);
    await page.clock.runFor(10_000);
    await expect.poll(() => page.evaluate(() => window.__notes[0].closed)).toBe(true);
  });

  test("알림을 누르면 닫히고, 11:00은 건너뛰고 11:30에 다시 뜬다", async ({ page }) => {
    await stubNotification(page, "granted");
    await startAt(page, "2026-12-10T10:29:56");
    await page.clock.runFor(5_000);
    await expect.poll(() => noteCount(page)).toBe(1);

    await page.evaluate(() => window.__notes[0].onclick?.());
    expect(await page.evaluate(() => window.__notes[0].closed)).toBe(true);
    await expect(page.getByText("쉬는 중", { exact: true })).toBeVisible();
    await expect(page.getByText(/11:00 알림은 건너뛰고 11:30부터/)).toBeVisible();

    await page.clock.runFor(30 * 60_000); // 11:00
    await page.waitForTimeout(1500);
    expect(await noteCount(page)).toBe(1);

    await page.clock.runFor(30 * 60_000); // 11:30
    await expect.poll(() => noteCount(page)).toBe(2);
    await expect(page.getByText("알림 켜짐")).toBeVisible();
  });

  test("표시 시간을 바꾸면 다음 알림의 유지 시간 문구가 바뀐다", async ({ page }) => {
    await stubNotification(page, "granted");
    await startAt(page, "2026-12-10T10:29:56");
    await page.getByLabel("표시 시간").selectOption("15");
    await page.clock.runFor(5_000);
    await expect.poll(() => noteCount(page)).toBe(1);
    expect(await page.evaluate(() => window.__notes[0].body)).toMatch(/ 15초 유지$/);
  });

  test("공휴일(2026-12-25)에는 알림 시각이 되어도 알림이 뜨지 않는다", async ({ page }) => {
    await stubNotification(page, "granted");
    await startAt(page, "2026-12-25T10:29:56");
    await expect(page.getByText("쉬는 날", { exact: true })).toBeVisible();
    await expect(page.getByText(/기독탄신일/)).toBeVisible();
    await expect(page.getByText("12월 28일 (월) 8:30")).toBeVisible();

    await page.clock.runFor(5_000);
    await page.waitForTimeout(1500);
    expect(await noteCount(page)).toBe(0);
  });

  test("탭을 늦게 열면 지나간 알림 시각을 나중에 띄우지 않는다", async ({ page }) => {
    await stubNotification(page, "granted");
    await startAt(page, "2026-12-10T10:50:00");
    await expect(page.getByText("알림 켜짐")).toBeVisible();
    await page.waitForTimeout(1500);
    expect(await noteCount(page)).toBe(0);
  });
});

test.describe("권한", () => {
  test("허용하기를 누르면 알림 켜짐으로 바뀌고 다음 알림부터 뜬다", async ({ page }) => {
    await stubNotification(page, "default");
    await startAt(page, "2026-12-10T10:29:56");
    await page.getByRole("button", { name: "알림 허용하기" }).click();
    await expect(page.getByText("알림 켜짐")).toBeVisible();

    await page.clock.runFor(5_000);
    await expect.poll(() => noteCount(page)).toBe(1);
  });

  test("차단된 상태에서는 안내를 보여 주고 알림을 보내지 않는다", async ({ page }) => {
    await stubNotification(page, "denied");
    await startAt(page, "2026-12-10T10:29:56");
    await expect(page.getByText("다시 허용하는 방법")).toBeVisible();
    await page.clock.runFor(5_000);
    await page.waitForTimeout(1500);
    expect(await noteCount(page)).toBe(0);
  });
});

test.describe("설정 유지", () => {
  test("업무 시간과 표시 시간은 탭을 닫았다 다시 열어도 유지된다", async ({ page }) => {
    await stubNotification(page, "granted");
    await startAt(page, "2026-12-10T10:00:00");
    await page.getByLabel("시작").selectOption({ label: "9:00" });
    await page.getByLabel("표시 시간").selectOption("30");
    await expect(page.getByText("하루 18번")).toBeVisible();

    await page.reload();
    await expect(page.getByLabel("시작")).toHaveValue("540");
    await expect(page.getByLabel("표시 시간")).toHaveValue("30");
    await expect(page.getByText("하루 18번")).toBeVisible();
  });

  test("끝 시각을 시작 시각보다 이르게 고르면 오류를 보여 주고 직전 업무 시간을 쓴다", async ({ page }) => {
    await stubNotification(page, "granted");
    await startAt(page, "2026-12-10T10:00:00");
    await page.getByLabel("끝").selectOption({ label: "8:00" });
    await expect(page.getByText("끝 시각은 시작 시각보다 늦어야 해요.")).toBeVisible();
    await expect(page.getByText("하루 19번")).toBeVisible();
  });
});

test.describe("개발용 짧은 간격", () => {
  test("간격을 1분으로 바꾸면 10:30과 10:31에 알림이 연달아 뜬다", async ({ page }) => {
    await stubNotification(page, "granted");
    await startAt(page, "2026-12-10T10:29:56");
    await expect(page.getByText("알림 켜짐")).toBeVisible();

    await page.getByLabel("짧은 간격").selectOption("1");
    await page.clock.runFor(5_000);
    await expect.poll(() => noteCount(page)).toBe(1);

    await page.clock.runFor(60_000);
    await expect.poll(() => noteCount(page)).toBe(2);
    await page.clock.runFor(60_000);
    await expect.poll(() => noteCount(page)).toBe(3);
  });
});

test.describe("알림 간격 설정", () => {
  test("간격을 1시간으로 바꾸면 10:30 다음 알림이 30분 뒤가 아니라 11:30에 뜬다", async ({ page }) => {
    await stubNotification(page, "granted");
    await startAt(page, "2026-12-10T10:29:56");
    await expect(page.getByText("알림 켜짐")).toBeVisible();

    await page.getByLabel("알림 간격", { exact: true }).selectOption("60");
    await page.clock.runFor(5_000);
    await expect.poll(() => noteCount(page)).toBe(1);

    await page.clock.runFor(30 * 60_000); // 11:00
    expect(await noteCount(page)).toBe(1);
    await page.clock.runFor(30 * 60_000); // 11:30
    await expect.poll(() => noteCount(page)).toBe(2);
  });
});
