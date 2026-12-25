import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const sources = {
  eventemitter3: "node_modules/eventemitter3/LICENSE",
  phaser: "node_modules/phaser/LICENSE.md",
  "phaser-template": "Phaser-template-LICENSE",
  "cormorant-garamond": "node_modules/@fontsource/cormorant-garamond/LICENSE",
  nunito: "node_modules/@fontsource/nunito/LICENSE",
};
for (const [name, source] of Object.entries(sources)) {
  test(name + " complete third-party notice", () => {
    assert.deepEqual(
      readFileSync("public/licenses/" + name + ".txt"),
      readFileSync(source),
    );
  });
}
