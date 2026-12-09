export const patterns = ["Abanico", "Corona", "Espiral"] as const;
export const colors = ["#fb7651", "#ab96ff", "#64d6c3", "#f1bd58"] as const;
export type Boss = {
  v: 1;
  name: string;
  color: number;
  pattern: number;
  rays: number;
  interval: number;
  warn: number;
  speed: number;
};
export type Run = [number, number];
export type Attempt = {
  v: 1;
  boss: Boss;
  seed: number;
  runs: Run[];
  ticks: number;
  outcome: number;
  hits: number;
};
export const initial: Boss = {
  v: 1,
  name: "Polilla de escoria",
  color: 0,
  pattern: 0,
  rays: 9,
  interval: 84,
  warn: 30,
  speed: 116,
};
const numberIn = (v: unknown, a: number, b: number): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= a && v <= b;
function record(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

export function validBoss(v: unknown): v is Boss {
  return (
    record(v) &&
    v.v === 1 &&
    typeof v.name === "string" &&
    v.name.trim().length > 0 &&
    v.name.length <= 40 &&
    numberIn(v.color, 0, 3) &&
    numberIn(v.pattern, 0, 2) &&
    numberIn(v.rays, 3, 16) &&
    numberIn(v.interval, 48, 150) &&
    numberIn(v.warn, 6, 42) &&
    numberIn(v.speed, 60, 190)
  );
}
export function validAttempt(v: unknown): v is Attempt {
  if (
    !record(v) ||
    v.v !== 1 ||
    !validBoss(v.boss) ||
    !numberIn(v.seed, 0, 0xffffffff) ||
    !numberIn(v.ticks, 1, 5400) ||
    !numberIn(v.hits, 0, 4) ||
    !numberIn(v.outcome, 0, 3) ||
    !Array.isArray(v.runs) ||
    v.runs.length > v.ticks
  )
    return false;
  let total = 0;
  for (const run of v.runs) {
    if (
      !Array.isArray(run) ||
      run.length !== 2 ||
      !numberIn(run[0], 0, 63) ||
      !numberIn(run[1], 1, 5400)
    )
      return false;
    total += run[1];
  }
  return total === v.ticks;
}
function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem("bosslab.v1." + key) || "null");
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem("bosslab.v1." + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function loadDraft(): Boss {
  const draft = read("draft");
  return validBoss(draft) ? draft : { ...initial };
}
export const saveDraft = (boss: Boss) => write("draft", boss);
export function attempts(): Attempt[] {
  const list = read("attempts");
  return Array.isArray(list) ? list.filter(validAttempt).slice(0, 12) : [];
}
export function saveAttempt(attempt: Attempt) {
  return write("attempts", [attempt, ...attempts()].slice(0, 12));
}
export function linkFor(kind: "jugar" | "repetir", value: Boss | Attempt) {
  const url = new URL(location.href);
  url.hash = kind + "=" + encodeURIComponent(JSON.stringify(value));
  return url.href;
}
export function fromLink(hash: string): unknown {
  if (hash.length > 130000) return null;
  try {
    return JSON.parse(decodeURIComponent(hash.slice(hash.indexOf("=") + 1)));
  } catch {
    return null;
  }
}
export const duration = (ticks: number) => (ticks / 60).toFixed(1) + " s";
export const outcomeLabel = (outcome: number) =>
  ["Intento detenido", "Victoria", "Derrota", "Tiempo agotado"][outcome] ||
  "Intento";
