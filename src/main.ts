import Phaser from "phaser";
import { config } from "./core/GameConfig";
import { bus, E } from "./core/EventBus";
import { state as s } from "./core/GameState";
import { controls } from "./systems/Wardrobe";
import { audio } from "./audio/AudioBridge";
import "./style.css";
controls();
audio();
const game = new Phaser.Game(config);
Object.assign(window, {
  render_game_to_text: () =>
    JSON.stringify({
      ...s,
      cues: s.cues,
      ...s.result,
      total: s.total,
      coordinates: "row and piece indices start at zero, top left",
    }),
  advanceTime: (ms: number) => {
    if (Number.isFinite(ms) && ms > 0) bus.emit("test:advance", ms);
  },
});
bus.on("test:advance", (ms: number) => {
  const scene = game.scene.getScene("play");
  if (scene?.scene.isActive() && "advance" in scene)
    (scene.advance as (ms: number) => void)(ms);
});
bus.on(E.enter, () => (document.body.dataset.ready = "true"));
