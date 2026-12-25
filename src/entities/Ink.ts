export type Paint = string | CanvasGradient;
export const ink = "#241735",
  gold = "#ffd581",
  milk = "#fff2ca";
export function pen(c: CanvasRenderingContext2D) {
  c.lineCap = c.lineJoin = "round";
  function draw(p: Path2D, fill: Paint = "", edge: Paint = "", w = 2) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(p, "evenodd");
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = w;
      c.stroke(p);
    }
  }
  function path(d: string, fill: Paint = "", edge: Paint = "", w = 2) {
    draw(new Path2D(d), fill, edge, w);
  }
  function oval(
    x: number,
    y: number,
    a: number,
    b: number,
    f: Paint,
    e: Paint = "",
    w = 2,
    r = 0,
  ) {
    const p = new Path2D();
    p.ellipse(x, y, a, b, r, 0, Math.PI * 2);
    draw(p, f, e, w);
  }
  function gradient(
    x: number,
    y: number,
    u: number,
    v: number,
    ...colors: string[]
  ) {
    const g = c.createLinearGradient(x, y, u, v);
    colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
    return g;
  }
  function star(x: number, y: number, r: number, n = 5, ratio = 0.46) {
    const p = new Path2D();
    for (let i = 0; i < 2 * n; i++) {
      const a = (i * Math.PI) / n,
        t = i % 2 ? r * ratio : r;
      p.lineTo(x + t * Math.sin(a), y - t * Math.cos(a));
    }
    p.closePath();
    return p;
  }
  function both(fn: (side: number) => void) {
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      fn(side);
      c.restore();
    }
  }
  return { draw, path, oval, gradient, star, both };
}
