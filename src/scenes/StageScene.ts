import Phaser from "phaser";
import { GAME } from "../core/Constants";
import { bus, E } from "../core/EventBus";
import { state as s, type Phase } from "../core/GameState";
import { pen, gold, ink } from "../entities/Ink";
import { drawMoth } from "../entities/Moth";
export class StageScene extends Phaser.Scene {
  surface: Phaser.Textures.CanvasTexture;
  last = 0;
  drawn = 0;
  burst = 0;
  entering = 0;
  constructor(key: string) {
    super(key);
  }
  create() {
    s.phase = this.scene.key as Phase;
    const { width, height } = this.scale;
    this.surface = (
      this.textures.exists("stage")
        ? this.textures.get("stage")
        : this.textures.createCanvas("stage", width, height)
    ) as Phaser.Textures.CanvasTexture;
    this.add.image(0, 0, "stage").setOrigin(0);
    this.entering = performance.now();
    this.last = this.entering;
    bus.on(E.action, this.pop, this);
    bus.on(E.transition, this.change, this);
    this.events.once("shutdown", () => {
      bus.off(E.action, this.pop, this);
      bus.off(E.transition, this.change, this);
    });
    bus.emit(E.enter);
    bus.emit(E.paint);
    this.renderStage(this.last);
  }
  pop() {
    this.burst = performance.now();
  }
  change(key: Phase) {
    if (key === s.phase) return;
    this.scene.start(key);
  }
  advance(dt: number) {
    if (
      s.phase !== "play" ||
      s.modal ||
      document.hidden ||
      s.history.length > s.act
    )
      return;
    const before = Math.ceil(s.left / 1000);
    s.left = Math.max(0, s.left - dt);
    if (before !== Math.ceil(s.left / 1000) && s.left <= GAME.warn * 1000)
      bus.emit(E.tick);
    if (!s.left) bus.emit("input:submit");
  }
  update() {
    const now = performance.now();
    this.advance(now - this.last);
    this.last = now;
    if (s.phase === "play") bus.emit("clock:update");
    if (s.modal || now - this.drawn < 30) return;
    this.drawn = now;
    this.renderStage(now);
  }
  renderStage(time: number) {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = still ? 0 : time,
      c = this.surface.context;
    const { oval, gradient, draw, star } = pen(c);
    c.save();
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.scale(GAME.scale, GAME.scale);
    c.translate(GAME.size / 2, 202);
    oval(
      0,
      180,
      212,
      32,
      gradient(0, 158, 0, 208, "#391e46", "#261333", "#52193d"),
      ink,
      4,
    );
    oval(
      0,
      171,
      212,
      31,
      gradient(0, 140, 0, 202, "#ffaf70", "#c64a58", "#65294a"),
      gold,
      4,
    );
    oval(0, 170, 192, 25, "#ffc0794a", gold, 1);
    oval(0, 167, 94, 15, "#2d133678");
    for (let j = 0; j < 20; j++) {
      const a = j * 2.7 + t * 0.00017;
      const r = 195 + 34 * Math.sin(13 * j + t * 0.0012);
      c.globalAlpha = 0.56 + 0.42 * Math.cos(t * 0.002 + j);
      draw(
        star(
          Math.sin(a) * r * 1.17,
          Math.cos(a) * r * 0.77 - 10,
          3 + (j % 8),
          4,
          0.23,
        ),
        gold,
      );
    }
    c.globalAlpha = 1;
    const pop = still ? 0 : Math.max(0, 1 - (t - this.burst) / 260);
    const enter = still ? 0 : Math.max(0, 1 - (t - this.entering) / 420);
    const scale = 1 + 0.04 * Math.sin(pop * Math.PI) - 0.08 * enter;
    c.translate(0, -6 + 5 * Math.sin(t * 0.002) + 24 * enter);
    c.scale(scale, scale);
    drawMoth(c, s.outfit, t, t % 3830 > 3670, pop);
    if (!still && (s.phase === "bow" || s.phase === "end")) {
      for (let j = 0; j < 45; j++) {
        const y = ((j * 279 + t * 0.11) % 420) - 207;
        c.fillStyle = [gold, "#ff839c", "#7ee9cc"][j % 3];
        c.fillRect(Math.sin(j * 4) * 246, y, Math.cos(j + t * 0.008) * 8, 7);
      }
    }
    c.restore();
  }
}
