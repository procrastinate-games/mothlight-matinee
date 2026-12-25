import { pen, ink, gold, milk } from "./Ink";
import { HOLES, THEMES } from "../core/Constants";
const tips = [
  "C110 -117 207 -160 251 -131 Q274 -108 231 -36 Q218 -7 179 8",
  "Q131 -140 188 -110 C245 -170 291 -65 216 -22 Q217 6 179 8",
  "Q158 -108 250 -146 Q258 -111 242 -89 Q253 -29 179 8",
  "Q129 -126 204 -130 Q196 -115 193 -102 Q239 -119 261 -101 Q227 -74 233 -48 Q231 -19 179 8",
];
const tails = [
  "Q197 94 196 161 Q168 109 118 110 Q74 120 37 37Z",
  "Q207 78 173 101 Q147 133 119 110 Q78 122 37 37Z",
  "Q202 61 163 89 Q162 113 158 130 Q102 124 90 104 Q62 86 37 37Z",
  "Q215 77 191 86 L172 80 L167 116 L140 100 L117 134 Q55 116 37 37Z",
];
export function drawMoth(
  c: CanvasRenderingContext2D,
  look: number[],
  t: number,
  blink: boolean,
  burst: number,
  slot = -1,
) {
  const { path, oval, gradient, star, both, draw } = pen(c);
  const [w, l, r] = look,
    A = THEMES[w],
    B = THEMES[l],
    D = THEMES[r];
  function crest(id: number, x: number, y: number, s: number) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    if (id === 0)
      path("M10 -23 A25 25 0 1 0 21 15 Q-16 11 10 -23", milk, ink, 2);
    if (id === 1) {
      for (let k = 0; k < 6; k++) {
        c.rotate(Math.PI / 3);
        oval(0, -14, 9, 13, milk);
      }
      oval(0, 0, 9, 9, "#f8a354", ink);
    }
    if (id === 2) {
      path("M-16 19 Q-32 -11 18 -26 Q33 14 -16 19", milk);
      path("M-19 23 L9 -13 M-8 9 L-10 -5 M-3 3 L12 1", "", A[2], 3);
    }
    if (id === 3) {
      draw(star(0, 0, 30, 10, 0.63), milk);
      oval(0, 0, 12, 12, gold, A[2]);
    }
    c.restore();
  }
  // Paired upper and lower wings, ink contours, inlaid border and enamel eyespots.
  if (slot < 1)
    both((side) => {
      const low = "M35 17 Q115 -45 186 4 " + tails[w];
      const high = "M34 14 Q44 -26 81 -70 " + tips[w] + " Q143 32 40 45Z";
      c.save();
      c.rotate(0.018 * Math.sin(t * 0.0028));
      for (const [k, d] of [low, high].entries()) {
        path(d, gradient(90, -112, 128, 112, A[1], A[3], A[2]), ink, 7);
        c.save();
        c.translate(9, 0);
        c.scale(0.91, 0.9);
        path(d, gradient(218, -110, 102, 105, A[0], A[1], A[2]), gold, 3);
        c.clip(new Path2D(d));
        if (k) {
          path(
            "M60 25 Q179 -7 247 -138 M36 9 Q179 -56 236 -160 M60 26 Q228 -6 261 -92",
            "",
            A[2],
            3,
          );
          path(
            "M38 -21 Q129 -16 152 -111 L258 -174 Q145 -72 161 -29 Q160 23 62 47Z",
            A[3] + "77",
          );
          path("M58 -76 Q158 -53 239 -151", "", milk, 4);
        } else {
          path(
            "M39 21 Q167 18 204 110 M52 22 Q86 33 155 121 M37 27 Q78 64 93 130",
            "",
            A[3],
            4,
          );
          path("M51 52 Q141 111 203 32 L209 140 L91 123Z", A[3] + "aa");
        }
        c.restore();
      }
      oval(186, -62, 43, 32, A[3], ink, 4, -0.65);
      oval(186, -62, 37, 26, A[2], gold, 2, -0.65);
      crest(w, 186, -62, 0.86);
      oval(145, 66, 33, 23, A[3], gold, 3, 0.75);
      draw(star(145, 66, 20, 4, 0.37), milk);
      for (const [x, y, a] of [
        [211, -103, 5],
        [224, -94, 4],
        [231, -81, 3],
        [200, -16, 5],
        [178, -4, 4],
        [165, 6, 3],
        [101, 78, 5],
        [117, 91, 4],
        [132, 97, 3],
        [171, 38, 5],
        [182, 51, 3],
      ])
        oval(x, y, a, a, milk);
      c.restore();
      if (slot === 0) return;
      // The two paper layers have actual star-shaped holes. An aligned pair exposes the lamp.
      const accessory = side < 0 ? l : r,
        palette = side < 0 ? B : D;
      const y1 = -36 + HOLES[0][w] * 23,
        y2 = -36 + HOLES[side < 0 ? 1 : 2][accessory] * 23;
      const x = 102;
      if (side > 0) path("M24 -94 Q102 -113 102 -23", "", gold, 4);
      else path("M17 34 Q100 81 102 27", "", gold, 5);
      oval(x, 0, 29, 60, milk, ink, 5);
      for (const [i, y] of [y1, y2].entries()) {
        const p = new Path2D();
        p.ellipse(x, 0, 29 - i * 4, 60 - i * 4, 0, 0, 2 * Math.PI);
        p.addPath(star(x, y, 18));
        draw(
          p,
          i
            ? gradient(73, 0, 130, 0, palette[3], palette[2], palette[3])
            : A[3],
          gold,
          2,
        );
      }
      if (y1 === y2) {
        c.save();
        c.shadowColor = "#ffbf25";
        c.shadowBlur = 27;
        draw(
          star(x, y1, 23 + Math.sin(0.004 * t) * 2 + burst * 6),
          "#ffdf55",
          "#fffdda",
          3,
        );
        draw(star(x, y1, 13), milk);
        c.restore();
      } else {
        draw(star(x, y2, 17), A[3], gold, 1.8);
        // An offset notch on the rim marks the position of the wing hole.
        path(`M137 ${y1 - 8}l-9 8 9 8Z`, milk, ink, 1);
      }
    });
  if (slot === 0) return;
  if (slot < 0) {
    // Striped velvet abdomen, booted feet and a pair of gloved hands.
    both(() => {
      path(
        "M14 112 Q29 120 26 145 Q48 144 41 158 Q12 166 10 151 L4 119",
        ink,
        ink,
        4,
      );
    });
    oval(
      0,
      77,
      49,
      67,
      gradient(-45, 20, 30, 140, milk, "#f1b079", "#b55254"),
      ink,
      6,
    );
    for (let i = 0; i < 3; i++) {
      const x = [46, 44, 35][i],
        y = 65 + i * 24;
      path(
        `M${-x} ${y}Q0 ${y + 28} ${x} ${y} L${x - 4} ${y + 14}Q0 ${y + 43} ${4 - x} ${y + 14}Z`,
        ink,
      );
    }
    both(() => {
      path("M36 48 Q74 66 44 91", "", ink, 16);
      oval(42, 91, 13, 16, milk, ink, 5, 0.55);
    });
    // Feathery feelers.
    both(() => {
      c.rotate(0.035 * Math.sin(t * 0.003));
      path("M27 -68 Q52 -150 119 -158", "", ink, 9);
      path("M32 -83 Q60 -158 117 -156", "", gold, 3);
      for (let i = 0; i < 10; i++) {
        let x = 51 + i * 7,
          y = -123 - i * 7 + i * i * 0.36;
        oval(
          x,
          y,
          5,
          17 - i * 0.65,
          i % 2 ? gold : "#f29168",
          ink,
          2,
          0.44 + i * 0.08,
        );
      }
      oval(119, -156, 8, 8, milk, ink, 3);
    });
    path(
      "M0 -105 Q64 -109 69 -57 L77 -63 L70 -38 L80 -39 Q65 17 0 14 Q-65 17 -80 -39 L-70 -38 L-77 -63 L-69 -57 Q-64 -109 0 -105",
      gradient(0, -98, 0, 8, "#ffffeb", milk, "#ffc386"),
      ink,
      6,
    );
    both(() => {
      oval(48, -23, 14, 8, "#ff968b");
      if (blink) path("M17 -37 Q30 -26 44 -39", "", ink, 6);
      else {
        oval(30, -43, 15, 20, ink);
        oval(25, -50, 5.8, 6, "#fff");
        oval(36, -38, 3, 3, "#ec99a8");
      }
      path("M49 -69 Q38 -76 28 -69", "", ink, 3);
    });
    path("M-9 -24Q0 -13 9 -24", "", ink, 4);
    draw(star(0, -73, 10, 4), "#f8b65b");
  }
  if (slot < 0 || slot === 1) {
    both(() => {
      const d = [
        "M0 13 Q-27 4 -75 -6 Q-55 54 -9 55Z",
        "M0 13 C-85 -38 -99 61 -28 40 L-54 70 L-10 56Z",
        "M0 15 Q-50 -19 -78 19 Q-68 48 -46 37 Q-47 65 -9 56Z",
        "M0 9 L-66 -5 L-56 22 L-79 32 L-46 43 L-44 66 L-10 51Z",
      ][l];
      path(d, gradient(0, -3, 0, 61, B[0], B[1], B[2]), ink, 5);
      path("M-55 12 Q-35 33 -4 23", "", milk, 3);
      oval(-39, 21, 5, 5, gold);
    });
    oval(0, 30, 22, 22, B[3], gold, 4);
    crest(l, 0, 30, 0.55);
  }
  if (slot < 0 || slot === 2) {
    const d = [
      "M-39 -91 Q-58 -162 0 -132 Q58 -162 39 -91Z",
      "M-39 -91 L-53 -136 L-20 -118 L0 -161 L20 -118 L53 -136 L39 -91Z",
      "M-39 -91 Q-76 -153 -21 -126 Q-21 -146 0 -162 Q21 -146 21 -126 Q76 -153 39 -91Z",
      "M-39 -91 L-55 -146 L-26 -115 L-21 -153 L0 -132 L21 -153 L26 -115 L55 -146 L39 -91Z",
    ][r];
    path(d, gradient(0, -149, 0, -94, D[0], D[1], D[2]), ink, 5);
    path("M-41 -96 Q0 -106 41 -96 L40 -85 Q0 -94 -40 -85Z", gold, ink, 4);
    oval(0, -114, 21, 21, D[3], gold, 3);
    crest(r, 0, -114, 0.56);
  }
}
export function swatch(slot: number, item: number) {
  const a = document.createElement("canvas");
  a.width = 160;
  a.height = 92;
  const c = a.getContext("2d")!,
    s = [0.28, 0.89, 1][slot];
  c.translate(80, [46, 18, 168][slot]);
  c.scale(s, s);
  drawMoth(c, [item, item, item], 0, false, 0, slot);
  return a.toDataURL();
}
