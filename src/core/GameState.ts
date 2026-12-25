import { GAME, brief, startLook, score } from "./Constants.ts";
export type Phase = "title" | "play" | "bow" | "end";
export type Locale = "en" | "ru";
function read(key: string) {
  try {
    return localStorage.getItem(GAME.key + key);
  } catch {
    return null;
  }
}
export function save(key: string, value: string) {
  try {
    localStorage.setItem(GAME.key + key, value);
  } catch {
    /* storage can be disabled in an embed */
  }
}
class GameState {
  phase: Phase = "title";
  locale: Locale = read("locale") === "ru" ? "ru" : "en";
  best = Number(read("best")) || 0;
  muted = read("mute") === "true";
  modal = "" as "" | "language" | "pause";
  outfit = [0, 3, 1];
  act = 0;
  offset = 0;
  left = GAME.round;
  history: {
    points: number;
    hits: boolean[];
    stars: boolean[];
    outfit: number[];
    timeout: boolean;
  }[] = [];
  row = 0;
  record = false;
  reset() {
    this.offset = this.history.length ? (this.offset + 1) % 4 : 0;
    this.history = [];
    this.act = 0;
    this.record = false;
    this.prepare();
  }
  prepare() {
    this.left = GAME.round;
    this.outfit = startLook(this.act, this.offset);
    this.row = 0;
  }
  get cues() {
    return brief(this.act, this.offset);
  }
  get result() {
    return score(this.outfit, this.cues);
  }
  get total() {
    return this.history.reduce((sum, h) => sum + h.points, 0);
  }
  finish() {
    if (this.history.length > this.act) return;
    this.history.push({
      ...this.result,
      outfit: [...this.outfit],
      timeout: this.left === 0,
    });
    if (this.history.length === GAME.acts && this.total > this.best) {
      this.best = this.total;
      this.record = true;
      save("best", String(this.best));
    }
  }
}
export const state = new GameState();
