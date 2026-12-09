import { createSession } from "./engine";
import {
  duration,
  linkFor,
  outcomeLabel,
  saveAttempt,
  type Attempt,
  type Boss,
} from "../../plataforma/src/model";
import { copyLink } from "./sharing";

const keyBits: Record<string, number> = {
  ArrowUp: 1,
  KeyW: 1,
  ArrowDown: 2,
  KeyS: 2,
  ArrowLeft: 4,
  KeyA: 4,
  ArrowRight: 8,
  KeyD: 8,
  KeyJ: 16,
  Space: 32,
  ShiftLeft: 32,
  ShiftRight: 32,
};
export function mountPlayer(root: HTMLElement, boss: Boss, replay?: Attempt) {
  root.innerHTML = `<header class="topbar"><a class="wordmark" href="#"><i class="mark" aria-hidden="true"></i>BossLab</a><span class="nav-active">Arena</span><a class="back" href="#">Volver al taller</a></header>
  <section class="play-shell"><div class="play-title"><div><span class="overline"></span><h1></h1></div><span class="chip">Motor v1</span></div>
  <div class="player-hud"><span data-hud></span><span data-clock></span></div>
  <div class="screen"><canvas width="640" height="360" tabindex="0" aria-label="Arena del combate"></canvas></div>
  <div class="play-actions"><button class="primary" data-start>Iniciar combate</button><button class="sub" data-pause disabled>Pausar</button><button class="sub" data-stop disabled>Terminar intento</button><button class="sub" data-share hidden>Copiar repetición</button></div>
  <div class="touchpad"><div><button data-bit="4" aria-label="Izquierda">◀</button><button data-bit="1" aria-label="Arriba">▲</button><button data-bit="2" aria-label="Abajo">▼</button><button data-bit="8" aria-label="Derecha">▶</button></div><div><button data-bit="16">Disparar</button><button data-bit="32">Esquivar</button></div></div>
  <p class="control-note">Mover con WASD o flechas · Mantener J para disparar · Espacio + dirección para esquivar</p><p class="notice" role="status"></p><input class="link-field" readonly hidden aria-label="Enlace de la repetición"></section>`;
  const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  q("h1").textContent = boss.name;
  q(".overline").textContent = replay ? "Repetición" : "Combate compartido";
  const canvas = q<HTMLCanvasElement>("canvas"),
    start = q<HTMLButtonElement>("[data-start]"),
    pause = q<HTMLButtonElement>("[data-pause]"),
    stop = q<HTMLButtonElement>("[data-stop]"),
    share = q<HTMLButtonElement>("[data-share]"),
    notice = q(".notice");
  const hud = q("[data-hud]"),
    clock = q("[data-clock]"),
    field = q<HTMLInputElement>(".link-field");
  let current: Awaited<ReturnType<typeof createSession>> | undefined,
    saved: Attempt | undefined,
    paused = false,
    ended = true,
    epoch = 0;
  const pressed = new Set<string>(),
    touches = new Map<number, number>();
  const send = () => {
    let mask = 0;
    for (const k of pressed) mask |= keyBits[k];
    for (const n of touches.values()) mask |= n;
    current?.setInput(mask);
  };
  const clear = () => {
    pressed.clear();
    touches.clear();
    send();
  };
  if (replay) {
    start.textContent = "Ver repetición";
    stop.hidden = true;
    q(".touchpad").hidden = true;
    q(".control-note").textContent =
      "La repetición reconstruye las entradas originales paso a paso.";
  }
  hud.textContent = "Piloto 4/4 · Jefe 45/45";
  clock.textContent = "0.0 s";
  import("./art").then(({ drawScene }) => {
    if (!current) drawScene(canvas, boss.color);
  });
  start.onclick = async () => {
    const token = ++epoch;
    current?.dispose();
    current = undefined;
    clear();
    start.disabled = true;
    ended = false;
    paused = false;
    share.hidden = true;
    field.hidden = true;
    saved = undefined;
    notice.textContent = "";
    try {
      const session = await createSession(
        canvas,
        boss,
        {
          update(s) {
            if (epoch !== token) return;
            hud.textContent =
              "Piloto " + s.life + "/4 · Jefe " + s.bossLife + "/45";
            clock.textContent = duration(s.tick);
            paused = s.paused;
            ended = s.ended;
            pause.textContent = paused ? "Continuar" : "Pausar";
            pause.disabled = ended;
            stop.disabled = ended;
            if (ended) {
              start.disabled = false;
              start.textContent = "Volver a jugar";
              if (replay) {
                start.textContent = "Repetir de nuevo";
                notice.textContent =
                  s.hits === replay.hits &&
                  s.tick === replay.ticks &&
                  (s.life === 0
                    ? 2
                    : s.bossLife === 0
                      ? 1
                      : s.tick >= 5400
                        ? 3
                        : 0) === replay.outcome
                    ? "Repetición verificada · " +
                      outcomeLabel(replay.outcome) +
                      " · " +
                      s.hits +
                      " impactos."
                    : "Los datos del intento no coinciden con el resultado del motor.";
              }
            }
          },
          finish(a) {
            saved = a;
            share.hidden = false;
            const stored = saveAttempt(a);
            notice.textContent =
              outcomeLabel(a.outcome) +
              " · " +
              a.hits +
              " impactos. " +
              (stored
                ? "Intento guardado en este navegador."
                : "Copia el enlace para conservar el intento.");
          },
        },
        replay,
      );
      if (token !== epoch) {
        session.dispose();
        return;
      }
      current = session;
      send();
      canvas.focus();
    } catch {
      start.disabled = false;
      ended = true;
      notice.textContent =
        "No se pudo abrir el motor WebAssembly. Actualiza el navegador o vuelve a intentarlo.";
    }
  };
  pause.onclick = () => {
    clear();
    current?.pause(!paused);
    canvas.focus();
  };
  stop.onclick = () => current?.finish();
  share.onclick = async () => {
    if (saved) await copyLink(linkFor("repetir", saved), field, notice);
  };
  const keys = (event: KeyboardEvent) => {
    if (ended || replay || paused || keyBits[event.code] === undefined) return;
    event.preventDefault();
    if (event.type === "keydown") pressed.add(event.code);
    else pressed.delete(event.code);
    send();
  };
  const blur = () => {
    clear();
    current?.pause(true);
  };
  const visibility = () => {
    if (document.hidden) blur();
  };
  root.querySelectorAll<HTMLButtonElement>("[data-bit]").forEach((btn) => {
    btn.onpointerdown = (e) => {
      if (ended || paused) return;
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      touches.set(e.pointerId, Number(btn.dataset.bit));
      send();
    };
    btn.onlostpointercapture = (e) => {
      touches.delete(e.pointerId);
      send();
    };
  });
  window.addEventListener("keydown", keys);
  window.addEventListener("keyup", keys);
  window.addEventListener("blur", blur);
  document.addEventListener("visibilitychange", visibility);
  return () => {
    epoch++;
    current?.dispose();
    window.removeEventListener("keydown", keys);
    window.removeEventListener("keyup", keys);
    window.removeEventListener("blur", blur);
    document.removeEventListener("visibilitychange", visibility);
  };
}
