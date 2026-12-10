import { expect, test } from "@playwright/test";

test("홈 화면이 열리고 제목과 설정 카드가 보인다", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("스트레칭 알림");
  await expect(page.getByRole("heading", { level: 1, name: "스트레칭 알림" })).toBeVisible();
  await expect(page.getByText("업무 시간", { exact: true })).toBeVisible();
  await expect(page.getByLabel("표시 시간")).toHaveValue("10");
});

test("설치형 웹앱 매니페스트가 이름과 아이콘을 담는다", async ({ request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.name).toBe("스트레칭 알림");
  expect(manifest.display).toBe("standalone");
  const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
  expect(sizes).toEqual(expect.arrayContaining(["192x192", "512x512"]));
  for (const icon of manifest.icons) {
    const res = await request.get(icon.src);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  }
});
