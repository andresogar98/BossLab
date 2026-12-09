import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import init, { Arena } from "../src/wasm/bosslab.js";

const bytes = await readFile(
  new URL("../src/wasm/bosslab_bg.wasm", import.meta.url),
);
const { memory } = await init({ module_or_path: bytes });
function trace(inputs, seed = 17, pattern = 0) {
  const game = new Arena(pattern, 84, 30, 116, 9, seed);
  const frames = [];
  try {
    for (const key of inputs) {
      game.step(key);
      frames.push([
        game.ticks(),
        game.player_x(),
        game.player_y(),
        game.life(),
        game.boss_life(),
        game.impacts(),
        game.telegraph(),
        game.result(),
        ...new Int16Array(memory.buffer, game.points(), game.count() * 2),
      ]);
    }
    return frames;
  } finally {
    game.free();
  }
}
test("una repetición conserva impactos, posiciones y resultado en cada paso", () => {
  const inputs = Array.from({ length: 600 }, (_, i) =>
    i % 90 < 30 ? 8 : i % 90 < 60 ? 4 : 0,
  );
  assert.deepEqual(trace(inputs), trace(inputs));
  const still = trace(Array(900).fill(0));
  assert.ok(
    still.some((frame) => frame[5] > 0),
    "el patrón de prueba debe alcanzar al piloto",
  );
});
test("la semilla forma parte de una corona reproducible", () => {
  const input = Array(245).fill(0);
  assert.deepEqual(trace(input, 1, 1), trace(input, 1, 1));
  assert.notDeepEqual(trace(input, 1, 1), trace(input, 800, 1));
});
test("el aviso se ve antes de la primera descarga y disparar permite ganar", () => {
  const frames = trace(
    Array.from({ length: 800 }, (_, i) => 16 | (i % 200 < 100 ? 8 : 4)),
  );
  assert.equal(frames[54][6], true);
  assert.equal(frames[82].length, 8);
  assert.ok(frames[83].length > 8);
  assert.equal(frames.at(-1)[7], 1);
  assert.deepEqual(
    frames.at(-1),
    frames.at(-2),
    "la simulación se detiene al terminar",
  );
});
test("esquivar cambia la posición y los límites mantienen al piloto en la arena", () => {
  assert.ok(trace([40])[0][1] > trace([8])[0][1]);
  const frames = trace(Array(600).fill(5));
  assert.ok(frames.at(-1)[1] >= 15 && frames.at(-1)[2] >= 18);
});
