import { pen, gold, milk, ink } from "../entities/Ink";
export function backdrop() {
  const el = document.querySelector<HTMLCanvasElement>("#theatre")!,
    c = el.getContext("2d")!;
  const W = innerWidth,
    H = innerHeight,
    K = Math.min(2, devicePixelRatio);
  el.width = W * K;
  el.height = H * K;
  c.scale(K, K);
  const { gradient, path, draw, oval, star, both } = pen(c);
  c.fillStyle = gradient(
    0,
    0,
    0,
    H,
    "#100d2b",
    "#241846",
    "#56305c",
    "#160e26",
  );
  c.fillRect(0, 0, W, H);
  c.translate(W / 2, 0);
  const box = document.querySelector("#stage")!.getBoundingClientRect();
  const x = box.x + box.width / 2 - W / 2,
    s = Math.min(box.width, (box.height * 4) / 3),
    y = box.y + box.height / 2;
  c.save();
  c.translate(x, 0);
  path(
    `M${-0.11 * s} -5L${0.11 * s} -5L${0.63 * s} ${y + s * 0.33}H${-0.63 * s}Z`,
    gradient(0, 0, 0, y + s * 0.34, "#fffdb82b", "#ffe1930b", "#ffca8700"),
  );
  const g = c.createRadialGradient(0, y, 5, 0, y, s * 0.68);
  g.addColorStop(0, "#ffb9799e");
  g.addColorStop(0.58, "#ffb57034");
  g.addColorStop(1, "#ffcd7000");
  c.fillStyle = g;
  c.fillRect(-s, 0, s * 2, H);
  c.restore();
  let seed = 127;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < Math.max(100, (W * H) / 3000); i++) {
    const a = (rnd() - 0.5) * W,
      b = rnd() * H;
    c.globalAlpha = 0.22 + rnd() * 0.6;
    if (i % 6 === 0) draw(star(a, b, 3 + rnd() * 5, 4, 0.23), gold);
    else oval(a, b, 1.1, 1.1, milk);
  }
  c.globalAlpha = 1;
  // Carved proscenium, velvet folds, braided cord and brass tassel.
  both(() => {
    const width = Math.min(W * (W < H ? 0.16 : 0.145), H * 0.34),
      h = H * 0.65;
    c.translate(W / 2, 0);
    c.scale(-1, 1);
    for (let i = 0; i < 3; i++) {
      const a = width * (1.16 + i * 0.38),
        b = H * (0.16 + 0.085 * (i === 1 ? 1 : 0));
      c.strokeStyle = "#e8a45599";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(a, 0);
      c.lineTo(a, b);
      c.stroke();
      oval(a, b - 14, 3, 3, gold);
      draw(star(a, b, 10 + i * 2, 4, 0.37), gold);
    }
    for (let i = 8; i > 0; i--) {
      const a = (width * i) / 8,
        b = a * 0.18;
      const d = `M-5 -3H${a} Q${a} ${h * 0.66} ${b} ${h} Q${a * 0.43} ${H * 0.79} ${a * 0.61} ${H + 10}H-5Z`;
      path(
        d,
        gradient(
          0,
          0,
          a,
          a * 0.14,
          "#230d2a",
          "#931941",
          "#571135",
          "#bd2b45",
          "#701139",
          "#340d2a",
        ),
        i === 8 ? gold : "#2c0a2877",
        i === 8 ? 4 : 1.6,
      );
    }
    path(
      `M0 ${h - 18}Q${width * 0.15} ${h - 7} ${width * 0.208} ${h - 8}L${width * 0.218} ${h + 7} Q${width * 0.12} ${h + 16} 0 ${h}Z`,
      gold,
      ink,
      2,
    );
    const a = width * 0.25;
    path(`M${a - 4} ${h} q20 10 5 35`, "", gold, 3);
    oval(a, h + 34, 6, 6, gold, ink);
    path(`M${a} ${h + 38} l8 25 q-8 5 -16 0Z`, gold, ink);
    for (let i = 3; i > 0; i--) {
      const w = width * (1.3 + i * 0.2),
        b = (Math.min(H * 0.25, 160) * i) / 3;
      const d = `M-5 -5H${w}Q${w * 0.62} ${b} -5 ${b}Z`;
      path(
        d,
        gradient(0, 0, 0, b, "#3e0a26", "#bb2645", "#7f173b", "#400f2d"),
        i === 3 ? gold : "#34102b",
        i === 3 ? 4 : 2,
      );
    }
  });
  c.fillStyle = gradient(0, H * 0.94, 0, H, "#130d2400", "#160c20");
  c.fillRect(-W / 2, H * 0.94, W, H * 0.06);
}
