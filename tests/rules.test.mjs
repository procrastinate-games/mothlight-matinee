import test from "node:test";
import assert from "node:assert/strict";
import { brief, score, startLook, GAME } from "../src/core/Constants.ts";
import { state } from "../src/core/GameState.ts";
for (let offset = 0; offset < 4; offset++) {
  for (let act = 0; act < GAME.acts; act++)
    test(
      "show " + offset + " act " + (act + 1) + " has exactly one perfect look",
      () => {
        let winners = [];
        const cues = brief(act, offset);
        for (let n = 0; n < 64; n++) {
          const look = [n >> 4, (n >> 2) % 4, n % 4];
          const { hits, stars, points } = score(look, cues);
          assert.equal(hits.length, 3);
          assert.equal(stars.length, 2);
          assert.equal(
            points,
            100 * hits.filter(Boolean).length +
              50 * stars.filter(Boolean).length,
          );
          if (points === 400) winners.push(look);
        }
        assert.equal(winners.length, 1);
        assert.equal(score(startLook(act, offset), cues).points, 0);
        if (!offset)
          assert.deepEqual(
            winners[0],
            [
              [0, 3, 1],
              [2, 0, 3],
              [1, 2, 0],
            ][act],
          );
      },
    );
}
test("scoring, duplicate submit guard and replay", () => {
  state.reset();
  for (let act = 0; act < 3; act++) {
    state.act = act;
    state.prepare();
    state.outfit = [
      [0, 3, 1],
      [2, 0, 3],
      [1, 2, 0],
    ][act];
    state.finish();
    state.finish();
  }
  assert.equal(state.total, 1200);
  state.reset();
  assert.equal(state.best, 1200);
  assert.equal(state.total, 0);
});
import { words } from "../src/core/Words.ts";
test("catalog parity", () => {
  assert.deepEqual(Object.keys(words.en).sort(), Object.keys(words.ru).sort());
  for (const [key, value] of Object.entries(words.en)) {
    const translation = words.ru[key];
    assert.equal(typeof translation, typeof value);
    if (Array.isArray(value)) assert.equal(value.length, translation.length);
    for (const line of [translation].flat()) assert.match(line, /[а-яё]/i);
  }
});
