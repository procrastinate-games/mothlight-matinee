import { GAME, HOLES } from "../core/Constants";
import { bus, E } from "../core/EventBus";
import { state as s, save, type Locale } from "../core/GameState";
import { words } from "../core/Words";
import { swatch } from "../entities/Moth";
import { backdrop } from "./Theatre";
import { version } from "../../package.json";
const q = (sel: string) => document.querySelector<HTMLElement>(sel)!;
const header = q("header"),
  panel = q("#panel"),
  dialog = q("dialog") as HTMLDialogElement;
const pics = [0, 1, 2].map((row) => [0, 1, 2, 3].map((id) => swatch(row, id)));
const icons = {
  globe:
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12H21"/>',
  sound: '<path d="M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19"/>',
  silent: '<path d="M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15"/>',
  pause: '<path d="M8 6V18M16 6V18" stroke-width="4"/>',
  arrow: '<path d="M4 12H20M13 5L20 12L13 19"/>',
  watch:
    '<circle cx="12" cy="14" r="8"/><path d="M12 9V14L15 16M10 2H14M12 2V5"/>',
  close: '<path d="M6 6L18 18M6 18L18 6"/>',
};
function icon(name: keyof typeof icons) {
  return `<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}
function globe() {
  return `<button data-id="lang" aria-label="Language / Язык" aria-haspopup="dialog">${icon("globe")} ${s.locale.toUpperCase()}</button>`;
}
const cta = (label: string) =>
  `<button data-id="go" class="cta">${label} ${icon("arrow")}</button>`;
let busy = false;
function refresh() {
  const t = words[s.locale],
    phase = s.phase;
  document.documentElement.lang = s.locale;
  document.title = t.title.join(" ");
  document.body.className = phase;
  header.innerHTML = `<div id="status">${phase === "title" ? t.best + "  " + s.best : phase === "play" ? icon("watch") + ' <span id="seconds"></span> <b>·</b> ' + t.act + " " + (s.act + 1) + "/3" : t.score + "  " + s.total}</div>
 <button data-id="sound" aria-label="${t.sound}" aria-pressed="${!s.muted}">${icon(s.muted ? "silent" : "sound")}</button>
 ${phase === "play" ? '<button data-id="pause" aria-label="' + t.pause + '">' + icon("pause") + "</button>" : ""}${globe()}`;
  if (phase === "title") {
    panel.innerHTML = `<h1>${t.title[0]}<em>${t.title[1]}</em></h1><p>${t.help}</p>${cta(t.start)}<small class="version">v${import.meta.env.VITE_GAME_VERSION || version}</small>`;
  } else if (phase === "play") {
    const rows = t.slots
      .map(
        (
          slot,
          i,
        ) => `<div class="row" role="group" aria-label="${slot}"><div class="cue"><span>${slot}</span><strong>${s.cues[i].map((j) => t.pieces[j]).join(t.or)}</strong><i></i></div>
 ${t.pieces.map((piece, j) => `<button data-id="p${i}${j}" aria-label="${slot} · ${piece}"><img src="${pics[i][j]}" alt="">${piece}</button>`).join("")}</div>`,
      )
      .join("");
    panel.innerHTML = `<div class="lead"><h2>${t.acts[s.act]}</h2><strong id="points"></strong></div><div id="track"><div></div></div>${rows}<div class="stars"></div>${cta(t.perform)}`;
    updateLook();
    clock();
  } else if (phase === "bow") {
    const h = s.history[s.act];
    const perfect = s.cues.map((_, slot) =>
      HOLES[slot].indexOf(
        HOLES[0].find((pos) =>
          s.cues.every((a, k) => a.some((j) => HOLES[k][j] === pos)),
        )!,
      ),
    );
    panel.innerHTML = `<small>${t.act} ${s.act + 1} · ${t.acts[s.act]}</small><h2>${h.timeout ? t.time : h.points === 400 ? t.perfect : t.bow}</h2><div class="big">+${h.points}</div>
 <div class="tally">${[...t.slots, t.stars].map((a, i) => `<span>${a}<b>${i === 3 ? h.stars.filter(Boolean).length * GAME.star : h.hits[i] ? GAME.cue : 0}</b></span>`).join("")}</div>
 <p>${t.outfit}<br><b>${perfect.map((id) => t.pieces[id]).join(" · ")}</b></p>${cta(s.act === GAME.acts - 1 ? t.final : t.next)}`;
  } else {
    panel.innerHTML = `<small>${s.total === 1200 ? t.all : s.record ? t.record : t.best + " " + s.best}</small><h2>${t.final}</h2><div class="big">${s.total} <small>/ 1200</small></div>
 <table><thead><tr><th>${t.act}</th><th>${t.breakdown}</th><th>${t.stars}</th><th>${t.score}</th></tr></thead><tbody>${s.history.map((h, i) => `<tr><td>${t.acts[i]}</td><td>${h.hits.filter(Boolean).length}/3</td><td>${h.stars.filter(Boolean).length}/2</td><td>${h.points}</td></tr>`).join("")}</tbody></table>
 <p>${t.points}</p>${cta(t.again)}<button class="home" data-id="home">${t.home}</button>`;
  }
  backdrop();
}
function clock() {
  const el = q("#seconds");
  if (!el) return;
  const seconds = String(Math.ceil(s.left / 1000));
  if (el.textContent !== seconds) el.textContent = seconds;
  q("#status").classList.toggle("warn", s.left <= GAME.warn * 1000);
  q("#track div").style.transform = "scaleX(" + s.left / GAME.round + ")";
}
function updateLook() {
  const t = words[s.locale],
    { stars, hits, points } = s.result;
  q("#points").innerText = points + " / 400";
  document.querySelectorAll(".row").forEach((el, i) => {
    el.classList.toggle("hit", hits[i]);
    el.classList.toggle("active", s.row === i);
    el.querySelector("i")!.innerText = hits[i] ? "✓" : "○";
    el.querySelector("i")!.setAttribute(
      "aria-label",
      hits[i] ? t.match : t.miss,
    );
    el.querySelectorAll("button").forEach((b, j) =>
      b.setAttribute("aria-pressed", String(j === s.outfit[i])),
    );
  });
  q(".stars").innerHTML = stars
    .map(
      (v, i) =>
        `<span class="${v ? "lit" : ""}">${v ? "★" : "☆"} ${t.slots[i + 1]}</span>`,
    )
    .join(" <b>·</b> ");
  q(".stars").setAttribute("aria-label", t.bonus);
}
let previous = "";
function popup(kind: "pause" | "language" | "", restore = false) {
  if (!s.modal && kind)
    previous = (document.activeElement as HTMLElement)?.dataset.id || "";
  const t = words[s.locale];
  s.modal = kind;
  bus.emit(E.pause);
  if (!kind) {
    dialog.close();
    dialog.innerHTML = "";
    if (restore) q(`[data-id="${previous}"]`)?.focus();
    return;
  }
  dialog.innerHTML =
    kind === "language"
      ? `<div class="lead"><strong>Language / Язык</strong><button data-id="close" aria-label="${t.close}">${icon("close")}</button></div>` +
        (["en", "ru"] as const)
          .map(
            (lang) =>
              `<button class="choice" lang="${lang}" data-id="${lang}" aria-pressed="${lang === s.locale}">${lang === "en" ? "English" : "Русский"} ${lang === s.locale ? "✓" : ""}</button>`,
          )
          .join("")
      : `<div class="lead"><h2>${t.paused}</h2>${globe()}</div><p>${t.hint}</p><p class="keys">${t.keys}</p><strong>${t.points}</strong><button class="cta" data-id="resume">${t.resume}</button>`;
  if (!dialog.open) dialog.showModal();
  dialog
    .querySelector<HTMLButtonElement>(
      kind === "language" ? "[aria-pressed=true]" : "[data-id=resume]",
    )
    ?.focus();
}
let returnToPause = false;
function select(row: number, item: number) {
  const before = s.result.stars;
  s.row = row;
  s.outfit[row] = item;
  updateLook();
  bus.emit(E.action, row);
  if (s.result.stars.some((v, i) => v && !before[i])) bus.emit(E.hit);
}
function submit() {
  if (busy || s.modal) return;
  busy = true;
  switch (s.phase) {
    case "title":
    case "end":
      bus.emit(s.phase === "title" ? E.start : E.restart);
      s.reset();
      bus.emit(E.transition, "play");
      break;
    case "play":
      s.finish();
      bus.emit(E.score, s.total);
      bus.emit(E.combo);
      bus.emit(E.transition, "bow");
      break;
    case "bow":
      if (s.act + 1 < GAME.acts) {
        s.act++;
        s.prepare();
        bus.emit(E.transition, "play");
      } else {
        bus.emit(E.over);
        bus.emit(E.transition, "end");
      }
  }
}
function action(id: string) {
  if (busy) return;
  bus.emit(E.wake);
  if (id === "go") submit();
  if (id === "home") {
    s.outfit = [0, 3, 1];
    bus.emit(E.transition, "title");
  }
  if (id === "sound") {
    s.muted = !s.muted;
    save("mute", String(s.muted));
    bus.emit(E.mute);
    refresh();
    q("[data-id=sound]").focus();
  }
  if (id === "pause") popup("pause");
  if (id === "resume") popup("", true);
  if (id === "lang") {
    returnToPause = s.modal === "pause";
    popup("language");
  }
  if (["en", "ru", "close"].includes(id)) {
    if (id !== "close") {
      s.locale = id as Locale;
      save("locale", id);
      refresh();
    }
    popup(returnToPause ? "pause" : "", true);
  }
  if (/^p\d\d$/.test(id) && s.phase === "play") select(+id[1], +id[2]);
}
export function controls() {
  bus.on(E.paint, () => {
    busy = false;
    refresh();
  });
  bus.on("clock:update", clock);
  bus.on("input:submit", submit);
  window.addEventListener("resize", backdrop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && s.phase === "play" && !s.modal) popup("pause");
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    action(s.modal === "language" ? "close" : "resume");
  });
  document.addEventListener("click", (e) => {
    const b = (e.target as Element).closest("button");
    if (b?.dataset.id) action(b.dataset.id);
  });
  document.addEventListener("keydown", (e) => {
    if (e.repeat || busy || e.ctrlKey || e.altKey || e.metaKey || s.modal)
      return;
    const k = e.key,
      target = (e.target as HTMLElement).closest("button");
    if (k === "Escape" && s.phase === "play") {
      action("pause");
      e.preventDefault();
      return;
    }
    if (k === "Enter" || k === " ") {
      if (target && !target.dataset.id?.match(/^p\d/)) return;
      if (target && k === " ") return;
      e.preventDefault();
      action("go");
      return;
    }
    if (s.phase !== "play" || !k.startsWith("Arrow")) return;
    e.preventDefault();
    bus.emit(E.wake);
    const row = (s.row + (k === "ArrowDown" ? 1 : k === "ArrowUp" ? 2 : 0)) % 3;
    if (row !== s.row) {
      s.row = row;
      updateLook();
    } else select(row, (s.outfit[row] + (k === "ArrowLeft" ? 3 : 1)) % 4);
    q(`[data-id=p${row}${s.outfit[row]}]`).focus();
  });
}
