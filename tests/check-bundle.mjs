import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
const dir = process.env.BUILD_DIR || "dist";
const html = readFileSync(dir + "/index.html", "utf8");
for (const name of readdirSync("public/licenses")) {
  const original = readFileSync("public/licenses/" + name, "utf8");
  assert.equal(readFileSync(dir + "/licenses/" + name, "utf8"), original);
  assert.ok(html.includes(original), "Missing embedded notice " + name);
}
assert.ok(
  html.includes(readFileSync("src/audio/waltz.mp3", "base64")),
  "Bundled music differs from source",
);
console.log(
  "All standalone and packaged notices match originals. Embedded soundtrack matches MP3.",
);
