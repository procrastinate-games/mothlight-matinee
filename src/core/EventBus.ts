import Phaser from "phaser";
export const bus = new Phaser.Events.EventEmitter();
export const E = {
  start: "game:start",
  over: "game:over",
  restart: "game:restart",
  transition: "scene:change",
  paint: "view:paint",
  enter: "spectacle:entrance",
  action: "spectacle:action",
  hit: "spectacle:hit",
  combo: "spectacle:combo",
  tick: "clock:tick",
  mute: "audio:toggle",
  pause: "game:pause",
  wake: "audio:init",
  score: "score:changed",
};
