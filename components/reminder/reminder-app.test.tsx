import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { ReminderApp } from "@/components/reminder/reminder-app";
import { skipAfterClick } from "@/lib/schedule";
import { loadSettings } from "@/lib/settings";

class FakeNotification {
  static permission: NotificationPermission = "default";
  static requestPermission = vi.fn(async () => {
    FakeNotification.permission = "granted";
    return "granted" as NotificationPermission;
  });
  constructor(
    public title: string,
    public options?: NotificationOptions,
  ) {}
  close() {}
}

function at(month: number, day: number, h: number, m = 0) {
  return new Date(2026, month - 1, day, h, m);
}

function setNow(date: Date) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(date);
}

async function openApp(date: Date, permission: NotificationPermission = "granted") {
  FakeNotification.permission = permission;
  setNow(date);
  render(<ReminderApp />);
  await screen.findByText("업무 시간");
}

beforeEach(() => {
  localStorage.clear();
  FakeNotification.requestPermission.mockClear();
  vi.stubGlobal("Notification", FakeNotification);
  vi.stubGlobal(
    "matchMedia",
    (query: string) =>
      ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList,
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("알림 권한", () => {
  test("권한을 정하지 않았으면 허용 안내와 버튼을 보여 주고, 누르면 알림 켜짐으로 바뀐다", async () => {
    await openApp(at(12, 10, 10, 12), "default");
    expect(screen.getByText("알림을 허용해 주세요")).toBeInTheDocument();
    expect(screen.getByText("알림 꺼짐")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "알림 허용하기" }));

    await screen.findByText("알림 켜짐");
    expect(FakeNotification.requestPermission).toHaveBeenCalledTimes(1);
    expect(screen.getByText("10:30", { selector: "p" })).toBeInTheDocument();
  });

  test("차단된 상태로 열면 차단됨과 다시 허용하는 방법을 보여 준다", async () => {
    await openApp(at(12, 10, 10, 12), "denied");
    expect(screen.getByText("차단됨")).toBeInTheDocument();
    expect(screen.getByText("다시 허용하는 방법")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "알림 허용하기" })).not.toBeInTheDocument();
  });
});

describe("홈 화면 상태", () => {
  test("평일 업무 시간에는 다음 스트레칭 시각, 남은 알림 수, 오늘 알림 목록을 보여 준다", async () => {
    await openApp(at(12, 10, 10, 12));
    expect(screen.getByText("다음 스트레칭")).toBeInTheDocument();
    expect(screen.getByText("10:30", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByText("알림 켜짐")).toBeInTheDocument();
    expect(screen.getByText(/오늘 남은 알림/)).toHaveTextContent("오늘 남은 알림 15번");
    const list = screen.getByRole("list", { name: "오늘 알림 시각" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(19);
  });

  test("목록에서 지난 시각과 다음 시각은 서로 구별된다", async () => {
    await openApp(at(12, 10, 10, 12));
    const list = screen.getByRole("list", { name: "오늘 알림 시각" });
    expect(within(list).getByText("8:30")).toHaveAttribute("data-state", "past");
    expect(within(list).getByText("10:30")).toHaveAttribute("data-state", "next");
    expect(within(list).getByText("11:00")).toHaveAttribute("data-state", "upcoming");
  });

  test("오늘 마지막 알림이 지나면 업무 시간 끝과 다음 날 첫 알림을 보여 준다", async () => {
    await openApp(at(12, 10, 18, 0));
    expect(screen.getByText("업무 시간 끝")).toBeInTheDocument();
    expect(screen.getByText("12월 11일 (금) 8:30")).toBeInTheDocument();
  });

  test("공휴일에는 쉬는 날과 공휴일 이름, 다음 근무일을 보여 준다", async () => {
    await openApp(at(12, 25, 9, 0));
    expect(screen.getByText("쉬는 날")).toBeInTheDocument();
    expect(screen.getByText(/기독탄신일/)).toBeInTheDocument();
    expect(screen.getByText("12월 28일 (월) 8:30")).toBeInTheDocument();
  });

  test("주말에도 쉬는 날을 보여 준다", async () => {
    await openApp(at(12, 12, 10, 0));
    expect(screen.getByText("쉬는 날")).toBeInTheDocument();
    expect(screen.getByText("12월 14일 (월) 8:30")).toBeInTheDocument();
  });

  test("알림을 눌러 쉬는 중이면 건너뛰는 시각과 다시 알릴 시각을 보여 준다", async () => {
    localStorage.setItem(
      "stretch-reminder:skip",
      JSON.stringify(skipAfterClick(at(12, 10, 10, 30))),
    );
    await openApp(at(12, 10, 10, 41));
    expect(screen.getByText("쉬는 중")).toBeInTheDocument();
    expect(screen.getByText("11:30", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByText(/10:30 알림을 눌러 닫았어요/)).toHaveTextContent(
      "11:00 알림은 건너뛰고 11:30부터 다시 알려 드려요.",
    );
    const list = screen.getByRole("list", { name: "오늘 알림 시각" });
    expect(within(list).getByText("11:00")).toHaveAttribute("data-state", "skip");
  });
});

describe("업무 시간 설정", () => {
  test("시작 시각을 바꾸면 저장 버튼 없이 바로 적용되고 하루 알림 수가 바뀐다", async () => {
    await openApp(at(12, 10, 10, 12));
    expect(screen.getByText("하루 19번 알려 드려요.", { exact: false })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("시작"), { target: { value: String(9 * 60) } });

    expect(screen.getByText("하루 18번 알려 드려요.", { exact: false })).toBeInTheDocument();
    expect(loadSettings(localStorage).start).toBe(540);
  });

  test("끝 시각이 시작 시각보다 이르면 오류를 보여 주고 직전의 올바른 업무 시간을 계속 쓴다", async () => {
    await openApp(at(12, 10, 10, 12));
    fireEvent.change(screen.getByLabelText("끝"), { target: { value: String(8 * 60) } });

    expect(screen.getByText("끝 시각은 시작 시각보다 늦어야 해요.")).toBeInTheDocument();
    expect(screen.getByText("하루 19번 알려 드려요.", { exact: false })).toBeInTheDocument();
    expect(loadSettings(localStorage).end).toBe(17 * 60 + 30);

    fireEvent.change(screen.getByLabelText("끝"), { target: { value: String(17 * 60) } });
    expect(screen.queryByText("끝 시각은 시작 시각보다 늦어야 해요.")).not.toBeInTheDocument();
    expect(screen.getByText("하루 18번 알려 드려요.", { exact: false })).toBeInTheDocument();
  });

  test("저장한 업무 시간은 다시 열어도 유지된다", async () => {
    localStorage.setItem(
      "stretch-reminder:settings",
      JSON.stringify({ start: 540, end: 600, duration: 20 }),
    );
    await openApp(at(12, 10, 8, 0));
    expect(screen.getByLabelText("시작")).toHaveValue("540");
    expect(screen.getByLabelText("끝")).toHaveValue("600");
    expect(screen.getByLabelText("표시 시간")).toHaveValue("20");
  });
});

describe("알림 표시 시간 설정", () => {
  test("처음에는 10초이고 안내 문구에도 10초가 나온다", async () => {
    await openApp(at(12, 10, 10, 12));
    expect(screen.getByLabelText("표시 시간")).toHaveValue("10");
    expect(screen.getByText("10초 (기본)")).toBeInTheDocument();
    expect(screen.getByText(/알림은 10초 뒤 저절로 사라지고/)).toBeInTheDocument();
  });

  test("5, 10, 15, 20, 30, 60초 중에서 고르고, 바꾸면 안내 문구가 따라 바뀐다", async () => {
    await openApp(at(12, 10, 10, 12));
    const select = screen.getByLabelText("표시 시간");
    expect(within(select).getAllByRole("option").map((o) => o.getAttribute("value"))).toEqual([
      "5",
      "10",
      "15",
      "20",
      "30",
      "60",
    ]);

    fireEvent.change(select, { target: { value: "15" } });

    expect(screen.getByText(/알림은 15초 뒤 저절로 사라지고/)).toBeInTheDocument();
    expect(loadSettings(localStorage).duration).toBe(15);
  });
});

describe("앱으로 설치", () => {
  test("브라우저가 설치를 제안할 수 있으면 버튼을 보여 주고, 누르면 설치 확인 창을 띄운다", async () => {
    await openApp(at(12, 10, 10, 12));
    expect(screen.queryByRole("button", { name: "앱으로 설치하기" })).not.toBeInTheDocument();

    const prompt = vi.fn(async () => {});
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt,
      userChoice: Promise.resolve({ outcome: "accepted", platform: "web" }),
    });
    act(() => {
      window.dispatchEvent(event);
    });

    fireEvent.click(await screen.findByRole("button", { name: "앱으로 설치하기" }));
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  test("설치를 제안할 수 없으면 버튼 없이 설치와 자동 시작 설명만 남는다", async () => {
    await openApp(at(12, 10, 10, 12));
    expect(screen.queryByRole("button", { name: "앱으로 설치하기" })).not.toBeInTheDocument();
    expect(screen.getByText("앱으로 설치")).toBeInTheDocument();
    expect(screen.getByText(/로그인할 때 자동으로 시작하게 할 수 있어요/)).toBeInTheDocument();
  });

  test("설치가 끝나면 설치됨과 로그인할 때 자동으로 시작하는 방법을 안내한다", async () => {
    await openApp(at(12, 10, 10, 12));
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    expect(await screen.findByText("설치됨")).toBeInTheDocument();
    expect(screen.getByText("로그인할 때 자동으로 시작하기")).toBeInTheDocument();
    expect(screen.getByText(/edge:\/\/apps/)).toBeInTheDocument();
    expect(screen.getByText(/chrome:\/\/apps/)).toBeInTheDocument();
  });

  test("설치한 앱 창에서 열면 처음부터 설치됨으로 보인다", async () => {
    vi.stubGlobal(
      "matchMedia",
      (query: string) =>
        ({
          matches: query === "(display-mode: standalone)",
          media: query,
          addEventListener() {},
          removeEventListener() {},
        }) as unknown as MediaQueryList,
    );
    await openApp(at(12, 10, 10, 12));
    expect(await screen.findByText("설치됨")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "앱으로 설치하기" })).not.toBeInTheDocument();
  });
});

describe("다른 창과 설정 공유", () => {
  test("다른 창에서 바꾼 표시 시간이 이 창에도 반영된다", async () => {
    await openApp(at(12, 10, 10, 12));
    act(() => {
      localStorage.setItem(
        "stretch-reminder:settings",
        JSON.stringify({ start: 510, end: 1050, duration: 30 }),
      );
      window.dispatchEvent(new StorageEvent("storage", { key: "stretch-reminder:settings" }));
    });
    await waitFor(() => expect(screen.getByLabelText("표시 시간")).toHaveValue("30"));
  });
});

describe("앱으로 설치: 화면이 준비되기 전에 온 설치 제안", () => {
  test("공휴일을 불러오는 중에 브라우저가 설치를 제안해도 버튼이 나타난다", async () => {
    FakeNotification.permission = "granted";
    setNow(at(12, 10, 10, 12));
    render(<ReminderApp />);
    const prompt = vi.fn(async () => {});
    act(() => {
      window.dispatchEvent(
        Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
          prompt,
          userChoice: Promise.resolve({ outcome: "dismissed", platform: "web" }),
        }),
      );
    });
    expect(await screen.findByRole("button", { name: "앱으로 설치하기" })).toBeInTheDocument();
  });
});

describe("개발용 짧은 간격", () => {
  test("개발 환경에서는 간격을 고를 수 있고, 1분으로 바꾸면 다음 알림이 1분 뒤가 된다", async () => {
    await openApp(at(12, 10, 10, 12));
    expect(screen.getByText("개발 전용")).toBeInTheDocument();
    expect(screen.getByText("10:30", { selector: "p" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("짧은 간격"), { target: { value: "1" } });

    await waitFor(() => expect(screen.getByText("10:13", { selector: "p" })).toBeInTheDocument());
  });

  test("쉬는 날 무시를 켜면 주말에도 다음 스트레칭을 오늘 시각으로 보여 준다", async () => {
    await openApp(at(12, 12, 10, 12)); // 토요일
    expect(screen.getByText("쉬는 날", { exact: true })).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("주말과 공휴일에도 알리기"));

    await screen.findByText("알림 켜짐");
  });

  test("운영 빌드에서는 개발용 설정 카드가 없고, 저장된 값이 있어도 무시한다", async () => {
    vi.stubEnv("NODE_ENV", "production");
    localStorage.setItem("stretch-reminder:dev", JSON.stringify({ step: 1, ignoreDays: true }));
    await openApp(at(12, 10, 10, 12));
    expect(screen.queryByText("개발 전용")).not.toBeInTheDocument();
    expect(screen.getByText("10:30", { selector: "p" })).toBeInTheDocument();
    vi.unstubAllEnvs();
  });
});

describe("알림 간격 설정", () => {
  test("간격을 45분으로 바꾸면 다음 알림 시각과 하루 알림 횟수가 바뀌고, 다시 열어도 유지된다", async () => {
    await openApp(at(12, 10, 10, 12));
    expect(screen.getByLabelText("알림 간격")).toHaveValue("30");
    expect(screen.getByText("10:30", { selector: "p" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("알림 간격"), { target: { value: "45" } });

    await waitFor(() => expect(screen.getByText("10:45", { selector: "p" })).toBeInTheDocument());
    expect(screen.getByText(/하루 13번 알려 드려요/)).toBeInTheDocument();
    expect(loadSettings(localStorage).interval).toBe(45);
  });

  test("운영 빌드에서도 설정한 알림 간격이 적용된다", async () => {
    vi.stubEnv("NODE_ENV", "production");
    localStorage.setItem(
      "stretch-reminder:settings",
      JSON.stringify({ start: 510, end: 1050, duration: 10, interval: 45 }),
    );
    await openApp(at(12, 10, 10, 12));
    expect(screen.getByText("10:45", { selector: "p" })).toBeInTheDocument();
    vi.unstubAllEnvs();
  });
});
