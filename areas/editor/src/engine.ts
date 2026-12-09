import init, { Arena } from "../../motor/src/wasm/bosslab";
import { drawScene } from "./art";
import type { Attempt, Boss, Run } from "../../plataforma/src/model";

let loading: ReturnType<typeof init> | undefined;
export async function loadEngine() {
  if (!loading)
    loading = init().catch((error) => {
      loading = undefined;
      throw error;
    });
  return loading;
}
function createWorld(b: Boss, seed: number) {
  return new Arena(b.pattern, b.interval, b.warn, b.speed, b.rays, seed);
}
function draw(
  canvas: HTMLCanvasElement,
  b: Boss,
  a: Arena,
  memory: WebAssembly.Memory,
) {
  drawScene(canvas, b.color, {
    x: a.player_x(),
    y: a.player_y(),
    t: a.ticks(),
    laser: a.shooting(),
    flash: a.flash(),
    warning: a.telegraph(),
    points: new Int16Array(memory.buffer, a.points(), a.count() * 2),
  });
}
export async function preview(
  canvas: HTMLCanvasElement,
  b: Boss,
  active: () => boolean,
) {
  const { memory } = await loadEngine();
  if (!active()) return;
  const a = createWorld(b, 712);
  try {
    for (let t = 0; t < b.interval + 32; t++) a.step(0);
    draw(canvas, b, a, memory);
  } finally {
    a.free();
  }
}
export type Status = {
  tick: number;
  life: number;
  bossLife: number;
  hits: number;
  paused: boolean;
  ended: boolean;
};
type Callbacks = {
  update: (s: Status) => void;
  finish: (attempt: Attempt) => void;
};
export async function createSession(
  canvas: HTMLCanvasElement,
  boss: Boss,
  cb: Callbacks,
  replay?: Attempt,
) {
  const { memory } = await loadEngine();
  const seed = replay?.seed ?? crypto.getRandomValues(new Uint32Array(1))[0];
  const a = createWorld(boss, seed);
  const runs: Run[] = [];
  let replayIndex = 0,
    offset = 0,
    input = 0,
    paused = false,
    ended = false,
    disposed = false;
  let last = 0,
    debt = 0,
    frame = 0,
    hudTick = 0;
  const status = () =>
    cb.update({
      tick: a.ticks(),
      life: a.life(),
      bossLife: a.boss_life(),
      hits: a.impacts(),
      paused,
      ended,
    });
  function finish() {
    if (ended || disposed) return;
    ended = true;
    cancelAnimationFrame(frame);
    status();
    if (!replay && a.ticks())
      cb.finish({
        v: 1,
        boss: { ...boss },
        seed,
        runs,
        ticks: a.ticks(),
        outcome: a.result(),
        hits: a.impacts(),
      });
  }
  function nextInput() {
    if (replay) {
      const run = replay.runs[replayIndex];
      if (++offset === run[1]) {
        replayIndex++;
        offset = 0;
      }
      return run[0];
    }
    const tail = runs[runs.length - 1];
    if (tail && tail[0] === input) tail[1]++;
    else runs.push([input, 1]);
    return input;
  }
  function loop(now: number) {
    if (disposed || ended || paused) return;
    if (last) debt += Math.min(now - last, 100);
    last = now;
    while (debt >= 1000 / 60) {
      debt -= 1000 / 60;
      a.step(nextInput());
      if (a.result() || (replay && a.ticks() >= replay.ticks)) {
        finish();
        break;
      }
    }
    draw(canvas, boss, a, memory);
    if (!ended) {
      if (a.ticks() - hudTick >= 6) {
        hudTick = a.ticks();
        status();
      }
      frame = requestAnimationFrame(loop);
    }
  }
  function pause(value: boolean) {
    if (disposed || ended || paused === value) return;
    paused = value;
    input = 0;
    last = 0;
    debt = 0;
    cancelAnimationFrame(frame);
    status();
    if (!paused) frame = requestAnimationFrame(loop);
  }
  draw(canvas, boss, a, memory);
  status();
  frame = requestAnimationFrame(loop);
  return {
    pause,
    finish,
    setInput: (v: number) => {
      input = v;
    },
    dispose: () => {
      if (!disposed) {
        disposed = true;
        cancelAnimationFrame(frame);
        a.free();
      }
    },
  };
}
