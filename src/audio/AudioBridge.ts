import { bus, E } from "../core/EventBus";
import { state } from "../core/GameState";
import url from "./waltz.mp3";
const track = new Audio(url);
track.loop = true;
track.volume = 0.28;
let ctx: AudioContext | undefined;
function sync() {
  if (
    state.muted ||
    state.modal ||
    document.hidden ||
    state.phase === "title"
  ) {
    track.pause();
    return;
  }
  void track.play().catch(() => {});
}
function ring(hz: number, duration = 0.18, delay = 0) {
  if (!ctx || state.muted || state.modal) return;
  const when = ctx.currentTime + delay,
    osc = ctx.createOscillator(),
    gain = ctx.createGain();
  osc.frequency.setValueAtTime(hz, when);
  osc.frequency.exponentialRampToValueAtTime(hz * 1.03, when + 0.04);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(0.055, when + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(when);
  osc.stop(when + duration);
}
export function audio() {
  bus.on(E.wake, () => {
    if (!state.muted && window.AudioContext) {
      ctx ??= new AudioContext();
      if (ctx.state === "suspended") void ctx.resume();
    }
    sync();
  });
  bus.on(E.enter, sync);
  bus.on(E.pause, sync);
  bus.on(E.mute, sync);
  document.addEventListener("visibilitychange", sync);
  bus.on(E.action, (slot: number) => ring([375, 470, 565][slot]));
  bus.on(E.hit, () => {
    ring(960, 0.5, 0.05);
    ring(1440, 0.4, 0.15);
  });
  bus.on(E.combo, () => {
    ring(680, 0.45);
    ring(850, 0.5, 0.08);
    ring(1020, 0.6, 0.16);
  });
  bus.on(E.tick, () => ring(325, 0.09));
}
