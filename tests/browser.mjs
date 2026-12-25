import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
const html = await readFile((process.env.BUILD_DIR || "dist") + "/index.html");
const host = createServer((req, res) => {
  res.setHeader("content-type", "text/html; charset=UTF-8");
  if (req.url === "/embed")
    res.end(
      '<style>*{margin:0;border:0}</style><iframe src="/games/mothlight-matinee/index.html" width="960" height="600"></iframe>',
    );
  else res.end(html);
});
await new Promise((r) => host.listen(0, "127.0.0.1", r));
const url = "http://127.0.0.1:" + host.address().port;
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    ["/usr/bin/chromium", "/usr/bin/google-chrome"].find(existsSync),
});
const errors = [];
const shots = "test-results/";
await mkdir(shots, { recursive: true });
const look = [
  [0, 3, 1],
  [2, 0, 3],
  [1, 2, 0],
];
async function run(mobile) {
  const page = await browser.newPage({
    locale: "ru-RU",
    viewport: mobile
      ? { width: 360, height: 640 }
      : { width: 1160, height: 770 },
    hasTouch: mobile,
    isMobile: mobile,
  });
  page.setDefaultTimeout(5000);
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("request", (req) => {
    if (!req.url().startsWith(url) && !req.url().startsWith("data:"))
      errors.push("Network dependency");
  });
  await page.addInitScript(() => {
    window.audioPlays = 0;
    document.addEventListener("playing", () => window.audioPlays++, true);
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const p = play.call(this);
      p.then(
        () => window.audioPlays++,
        () => {},
      );
      return p;
    };
  });
  await page.goto(url + (mobile ? "/" : "/embed"));
  let f = mobile ? page.mainFrame() : page.frames()[1];
  const state = () =>
    f.evaluate(() => JSON.parse(window.render_game_to_text()));
  const get = (id) => f.locator('[data-id="' + id + '"]:visible').last();
  const click = async (id) => (mobile ? get(id).tap() : get(id).click());
  const key = (k) => page.keyboard.press(k);
  const phase = (p) => f.waitForSelector("body." + p);
  const snap = async (name) => {
    await page.waitForTimeout(320);
    const over = await f.evaluate(() =>
      [
        ...document.querySelectorAll(
          "button,.cue,#stage,#panel,header,h1,h2,.stars,table",
        ),
      ]
        .filter((e) => {
          const b = e.getBoundingClientRect();
          return (
            b.width &&
            (b.x < -0.5 ||
              b.right > innerWidth + 0.5 ||
              b.y < -0.5 ||
              b.bottom > innerHeight + 0.5 ||
              e.scrollWidth > e.clientWidth + 3)
          );
        })
        .map((e) => [e.tagName, e.className, e.innerText.slice(0, 20)]),
    );
    if (over.length) errors.push(name + ": " + JSON.stringify(over));
    await f
      .locator("body")
      .screenshot({
        path: shots + (mobile ? "phone" : "desktop") + "-" + name + ".png",
      });
  };
  await phase("title");
  assert.equal((await state()).locale, "en");
  await snap("title");
  if (!mobile) {
    await get("lang").focus();
    await key("Enter");
  } else await click("lang");
  await snap("language");
  await click("ru");
  assert.equal((await state()).locale, "ru");
  await page.reload();
  const frame = mobile ? page.mainFrame() : page.frames()[1];
  f = frame;
  await phase("title");
  assert.equal((await state()).locale, "ru");
  await snap("title-ru");
  await click("go");
  await phase("play");
  await click("p00");
  if (mobile) await click("pause");
  else await key("Escape");
  await snap("pause");
  const before = await state();
  await click("lang");
  await click("en");
  assert.deepEqual((await state()).outfit, before.outfit);
  assert.equal((await state()).left, before.left);
  assert.equal((await state()).locale, "en");
  await click("resume");
  assert.ok((await f.evaluate(() => window.audioPlays)) > 0);
  await click("sound");
  assert.equal((await state()).muted, true);
  await click("sound");
  for (let a = 0; a < 3; a++) {
    if (a) {
      await click("go");
      await phase("play");
    }
    if (a === 1) {
      await click("lang");
      await click("ru");
    }
    if (mobile && a === 2) {
      await page.setViewportSize({ width: 640, height: 360 });
      await snap("landscape");
      await page.setViewportSize({ width: 360, height: 640 });
    }
    await snap("act" + a);
    if (mobile || a) {
      for (let i = 0; i < 3; i++) await click("p" + i + look[a][i]);
    } else {
      await key("ArrowDown");
      await key("ArrowRight");
      await key("ArrowDown");
      await key("ArrowRight");
    }
    assert.equal((await state()).points, 400);
    await snap("perfect" + a);
    if (mobile || a) await click("go");
    else await key("Enter");
    await phase("bow");
    assert.equal((await state()).total, 400 * (a + 1));
    await snap("bow" + a);
  }
  await click("go");
  await phase("end");
  await snap("end-ru");
  assert.equal((await state()).best, 1200);
  await click("go");
  await phase("play");
  assert.equal((await state()).locale, "ru");
  assert.equal((await state()).total, 0);
  await f.evaluate(() => window.advanceTime(30010));
  await phase("bow");
  assert.ok((await state()).history[0].timeout);
  await page.reload();
  const again = mobile ? page.mainFrame() : page.frames()[1];
  await again.waitForSelector("body.title");
  assert.equal(
    await again.evaluate(() => JSON.parse(window.render_game_to_text()).best),
    1200,
  );
  await page.close();
  console.log(
    mobile ? "Mobile touch" : "Desktop iframe, mouse and keys",
    "perfect score, restart, locale, mute, audio and storage passed",
  );
}
try {
  await run(true);
  await run(false);
  const p = await browser.newPage();
  await p.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get: () => {
        throw new Error("Storage disabled");
      },
    });
  });
  await p.goto(url);
  await p.click("[data-id=lang]");
  await p.click("[data-id=ru]");
  await p.click("[data-id=go]");
  await p.waitForSelector("html[lang=ru] body.play");
  console.log("Blocked storage passed");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  host.close();
}
