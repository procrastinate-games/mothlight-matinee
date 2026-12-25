import { chromium } from "playwright-core";
import { readFile, writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({
    viewport: { width: 960, height: 600 },
    reducedMotion: "reduce",
  });
  await p.route("http://cover.local/", async (route) =>
    route.fulfill({
      contentType: "text/html",
      body: await readFile("dist/index.html"),
    }),
  );
  await p.goto("http://cover.local/");
  await p.waitForSelector("body.title");
  await p.addStyleTag({
    content:
      "header,#panel>*:not(h1){visibility:hidden;display:none} main{grid-template-rows:1fr} #panel h1{font-size:92px} #panel{transform:translateX(-4%)}",
  });
  await p.evaluate(async () => {
    window.dispatchEvent(new Event("resize"));
    await document.fonts.ready;
  });
  await p.waitForTimeout(500);
  const shot = await p.screenshot();
  const data = await p.evaluate(
    async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = 960;
      c.height = 600;
      c.getContext("2d").drawImage(img, 0, 0);
      return c.toDataURL("image/webp", 0.94).split(",")[1];
    },
    "data:image/png;base64," + shot.toString("base64"),
  );
  await writeFile("public/cover.webp", Buffer.from(data, "base64"));
} finally {
  await browser.close();
}
