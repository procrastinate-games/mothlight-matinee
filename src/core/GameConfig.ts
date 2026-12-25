import Phaser from "phaser";
import { GAME } from "./Constants";
import { StageScene } from "../scenes/StageScene";
export const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.CANVAS,
  transparent: true,
  parent: "stage",
  banner: false,
  width: GAME.size * GAME.scale,
  height: GAME.height * GAME.scale,
  audio: { noAudio: true },
  input: { keyboard: false, mouse: false, touch: false },
  scene: ["title", "play", "bow", "end"].map((key) => new StageScene(key)),
};
