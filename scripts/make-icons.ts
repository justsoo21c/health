/**
 * app/icon.svg에서 설치형 웹앱(PWA)용 PNG 아이콘을 만든다.
 * 실행: bun scripts/make-icons.ts  (Playwright Chromium으로 SVG를 그린다)
 */
import { readFileSync } from "node:fs";

import { chromium } from "@playwright/test";

const svg = readFileSync("app/icon.svg", "utf8");
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;
const browser = await chromium.launch(executablePath ? { executablePath } : {});

for (const size of [192, 512]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
  );
  await page.screenshot({ path: `public/icon-${size}.png` });
  await page.close();
}
await browser.close();
