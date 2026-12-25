import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
});
try {
  const page = await browser.newPage({
    viewport: { width: 360, height: 740 },
    hasTouch: true,
    isMobile: true,
  });
  await page.goto(process.env.GAME_URL || "http://127.0.0.1:4173/");
  for (let i = 0; i < 3; i++) {
    const t = Date.now();
    await page.tap("[data-id=go]");
    await page.waitForSelector(".bow", { timeout: 34000 });
    const state = JSON.parse(
      await page.evaluate(() => window.render_game_to_text()),
    );
    const elapsed = Date.now() - t;
    console.log("Act", i + 1, elapsed + "ms", state.history[i]);
    assert.ok(elapsed >= 29900 && elapsed <= 32000);
    assert.equal(state.history[i].timeout, true);
  }
  await page.tap("[data-id=go]");
  await page.waitForSelector(".end");
  assert.equal(await page.locator(".big").innerText(), "0 / 1200");
} finally {
  await browser.close();
}
