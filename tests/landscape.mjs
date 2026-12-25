import { chromium } from "playwright-core";
import { mkdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    ["/usr/bin/chromium", "/usr/bin/google-chrome"].find(existsSync),
});
const html = await readFile((process.env.BUILD_DIR || "dist") + "/index.html");
const errors = [];
await mkdir("test-results", { recursive: true });
try {
  for (const lang of ["en", "ru"]) {
    const page = await browser.newPage({
      viewport: { width: 568, height: 320 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("http://standalone.local/", (r) =>
      r.fulfill({ contentType: "text/html", body: html }),
    );
    await page.goto("http://standalone.local/");
    const tap = async (id) =>
      page
        .locator('[data-id="' + id + '"]:visible')
        .last()
        .tap({ timeout: 4000 });
    if (lang === "ru") {
      await tap("lang");
      await tap("ru");
    }
    await tap("go");
    await page.waitForSelector("body.play");
    await page.evaluate(() => document.fonts.ready);
    for (let act = 0; act < 2; act++) {
      await tap("go");
      await page.waitForSelector("body.bow");
      await tap("go");
      await page.waitForSelector("body.play");
    }
    for (const [width, height] of [
      [480, 320],
      [568, 320],
      [640, 320],
      [640, 350],
      [640, 351],
      [640, 360],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(180);
      const report = await page.evaluate(() => {
        const controls = [...document.querySelectorAll(".row button")];
        const small = controls.filter((b) => {
          const r = b.getBoundingClientRect();
          return r.height < 44 || r.width < 44;
        });
        const over = [
          ...document.querySelectorAll(
            "button,.cue,#panel,.lead,.stars,header",
          ),
        ].filter((e) => {
          const r = e.getBoundingClientRect();
          return (
            r.width &&
            (r.x < 0 ||
              r.y < 0 ||
              r.right > innerWidth ||
              r.bottom > innerHeight ||
              e.scrollWidth > e.clientWidth + 1 ||
              e.scrollHeight > e.clientHeight + 1)
          );
        });
        const hidden = controls.filter((b) => {
          const r = b.getBoundingClientRect();
          return !b.contains(
            document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
          );
        });
        return {
          width: innerWidth,
          height: innerHeight,
          count: controls.length,
          minWidth: Math.min(
            ...controls.map((e) => e.getBoundingClientRect().width),
          ),
          minHeight: Math.min(
            ...controls.map((e) => e.getBoundingClientRect().height),
          ),
          issues: [...small, ...over, ...hidden].map(
            (e) => e.className || e.tagName,
          ),
        };
      });
      console.log(lang, JSON.stringify(report));
      if (
        report.width !== width ||
        report.height !== height ||
        report.issues.length ||
        report.count !== 12
      )
        errors.push([lang, width, height, report]);
      if (width <= 568)
        await page.screenshot({
          path: "test-results/compact-" + lang + width + ".png",
        });
    }
    await page.setViewportSize({ width: 568, height: 320 });
    for (const id of ["p01", "p12", "p20"]) await tap(id);
    assert.equal(
      await page.evaluate(
        () => JSON.parse(window.render_game_to_text()).points,
      ),
      400,
    );
    await tap("go");
    await page.waitForSelector("body.bow");
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
