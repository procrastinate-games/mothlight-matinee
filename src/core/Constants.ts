export const GAME = {
  round: 30000,
  acts: 3,
  cue: 100,
  star: 50,
  key: "pg:mothlight-matinee:",
  warn: 5,
  size: 560,
  height: 420,
  scale: 2,
};
export const HOLES = [
  [0, 1, 2, 3],
  [2, 3, 1, 0],
  [1, 0, 3, 2],
];
export const THEMES = [
  ["#a7c7ff", "#6674cc", "#403983", "#252155"],
  ["#ffb3af", "#ed6684", "#ab3067", "#521f50"],
  ["#adf7df", "#4ccab7", "#227a8b", "#173e60"],
  ["#ffe89a", "#ffaf49", "#cb5634", "#662649"],
];
// Offset the wing indices in each cue on replay. The accessories use their own hole order.
const OPTIONS = [
  [[0], [1, 3], [1, 2]],
  [
    [2, 3],
    [0, 2],
    [0, 3],
  ],
  [
    [0, 1],
    [2, 3],
    [0, 2],
  ],
];
const STARTS = [
  [2, 2, 0],
  [0, 1, 2],
  [3, 0, 1],
];
export function shift(slot: number, item: number, offset: number) {
  return HOLES[slot].indexOf((HOLES[slot][item] + offset) % 4);
}
export function brief(act: number, offset: number) {
  return OPTIONS[act].map((items, slot) =>
    items.map((item) => shift(slot, item, offset)).sort(),
  );
}
export function startLook(act: number, offset: number) {
  return STARTS[act].map((item, slot) => shift(slot, item, offset));
}
export function score(look: number[], cues: number[][]) {
  const hits = look.map((item, slot) => cues[slot].includes(item));
  const holes = look.map((item, slot) => HOLES[slot][item]);
  const stars = holes.slice(1).map((h) => h === holes[0]);
  return {
    hits,
    stars,
    points:
      hits.filter(Boolean).length * GAME.cue +
      stars.filter(Boolean).length * GAME.star,
  };
}
