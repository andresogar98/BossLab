import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  attempts,
  colors,
  duration,
  linkFor,
  loadDraft,
  outcomeLabel,
  patterns,
  saveDraft,
  validBoss,
  type Boss,
} from "../../plataforma/src/model";
import { specimen, drawScene } from "./art";
import { preview } from "./engine";
import { copyLink } from "./sharing";

type IconName =
  | "play"
  | "share"
  | "tune"
  | "arena"
  | "flask"
  | "fan"
  | "ring"
  | "spiral";
function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, string> = {
    play: "M7 4l13 8-13 8z",
    share: "M9 15l7-7 M11 7h7v7 M18 16v4H4V6h4",
    tune: "M4 7h6m4 0h6M4 17h10m4 0h2 M10 4v6m4 4v6",
    arena: "M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5 M8 12h8m-4-4v8",
    flask: "M9 3h6m-5 0v6L4 19q0 2 2 2h12q2 0 2-2l-6-10V3 M8 15h8",
    fan: "M12 20V4m0 16L4 6m8 14L20 6",
    ring: "M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18 M12 9v6m-3-3h6",
    spiral: "M12 12q0-4 4-3t1 7q-5 6-11 0T9 4q8-4 12 6",
  };
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={name === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
function Specimen({ color }: { color: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    c.clearRect(0, 0, 132, 96);
    c.drawImage(specimen(color), 0, 0);
  }, [color]);
  return <canvas ref={ref} width="132" height="96" aria-hidden="true" />;
}
function Range({
  label,
  id,
  value,
  min,
  max,
  unit,
  change,
}: {
  label: string;
  id: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  change: (v: number) => void;
}) {
  const display = unit === " s" ? (value / 60).toFixed(2) + unit : value + unit;
  return (
    <div className="range">
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{display}</output>
      <input
        id={id}
        type="range"
        aria-valuetext={display}
        min={min}
        max={max}
        step="1"
        value={value}
        style={{
          backgroundSize: ((value - min) / (max - min)) * 100 + "% 100%",
        }}
        onChange={(e) => change(+e.target.value)}
      />
    </div>
  );
}
function Studio({ history }: { history: boolean }) {
  const [boss, setBoss] = useState(loadDraft),
    [persisted, persist] = useState(true),
    [published, publish] = useState(""),
    [ready, setReady] = useState(false),
    [err, setErr] = useState("");
  const ref = useRef<HTMLCanvasElement>(null),
    field = useRef<HTMLInputElement>(null),
    note = useRef<HTMLParagraphElement>(null);
  const library = history ? attempts() : [];
  function change<K extends keyof Boss>(key: K, value: Boss[K]) {
    const next = { ...boss, [key]: value };
    setBoss(next);
    publish("");
    if (validBoss(next)) persist(saveDraft(next));
    else persist(false);
  }
  useEffect(() => {
    if (!ref.current) return;
    let active = true;
    const canvas = ref.current;
    drawScene(canvas, boss.color);
    preview(canvas, boss, () => active)
      .then(() => {
        if (active) {
          setReady(true);
          setErr("");
        }
      })
      .catch(() => {
        if (active) setErr("No se pudo iniciar WebAssembly en este navegador.");
      });
    return () => {
      active = false;
    };
  }, [boss, history]);
  return (
    <>
      <header className="topbar">
        <a className="wordmark" href="#">
          <i className="mark" aria-hidden="true" />
          BossLab
        </a>
        <nav>
          <a href="#taller" className={!history ? "nav-active" : ""}>
            Taller
          </a>
          <a href="#intentos" className={history ? "nav-active" : ""}>
            Repeticiones
          </a>
        </nav>
        <span className="engine-state">
          <i className={ready ? "led" : "dim"} />
          {ready ? "Motor listo" : history ? "Archivo local" : "Cargando motor"}
        </span>
      </header>
      {history ? (
        <section className="workspace">
          <div className="page-heading">
            <div>
              <p className="overline">Archivo local</p>
              <h1>Repeticiones</h1>
            </div>
          </div>
          {library.length ? (
            <div className="records">
              {library.map((a, i) => (
                <article className="record" key={a.seed + "-" + i}>
                  <Specimen color={a.boss.color} />
                  <div>
                    <h2>{a.boss.name}</h2>
                    <p>
                      {outcomeLabel(a.outcome)} · {duration(a.ticks)} · {a.hits}{" "}
                      impactos
                    </p>
                  </div>
                  <a className="sub" href={linkFor("repetir", a)}>
                    Ver repetición
                  </a>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty">
              <Icon name="flask" />
              <h2>Aún no hay intentos</h2>
              <p>
                Juega un combate desde el taller. Tus últimas doce partidas se
                guardan en este navegador.
              </p>
              <a className="primary" href="#taller">
                Abrir el taller
              </a>
            </div>
          )}
        </section>
      ) : (
        <section className="workspace">
          <div className="page-heading">
            <div>
              <p className="overline">
                <span className="small-cross">✣</span> Taller de jefes
              </p>
              <h1>{boss.name.trim() || "Jefe sin nombre"}</h1>
            </div>
            <div className="heading-actions">
              <button
                className="sub"
                disabled={!validBoss(boss)}
                onClick={() => publish(linkFor("jugar", boss))}
              >
                <Icon name="share" />
                Compartir versión
              </button>
              <a
                className="primary"
                aria-disabled={!validBoss(boss) || !ready}
                href={
                  validBoss(boss) && ready ? linkFor("jugar", boss) : undefined
                }
              >
                <Icon name="play" />
                Probar combate
              </a>
            </div>
          </div>
          {published && (
            <div className="share-panel">
              <label htmlFor="snapshot">Enlace de esta versión</label>
              <input
                id="snapshot"
                ref={field}
                readOnly
                value={published}
                onFocus={(e) => e.target.select()}
              />
              <button
                className="sub"
                onClick={() => {
                  void copyLink(published, field.current!, note.current!);
                }}
              >
                Copiar
              </button>
              <a href={published}>Abrir</a>
              <p ref={note} role="status" />
            </div>
          )}
          <div className="workgrid">
            <div className="stage-stack">
              <section className="arena-panel">
                <div className="panel-title">
                  <h2>
                    <Icon name="arena" />
                    Arena de prueba
                  </h2>
                  <span className="arena-resolution">640 × 360</span>
                </div>
                <div className="screen">
                  <canvas
                    ref={ref}
                    width="640"
                    height="360"
                    aria-label="Vista previa del jefe y del patrón de proyectiles"
                  />
                </div>
                <div className="arena-legend">
                  <span>
                    <i className="legend-player" />
                    Piloto
                  </span>
                  <span>
                    <i
                      className="legend-shot"
                      style={{ background: colors[boss.color] }}
                    />
                    Proyectil
                  </span>
                  <span className="preview-tag">Vista previa</span>
                </div>
              </section>
              <section className="sequence">
                <div className="panel-title">
                  <h2>Secuencia de ataque</h2>
                  <span>{(boss.interval / 60).toFixed(2)} s por ciclo</span>
                </div>
                <div className="track" aria-label="Orden del ciclo de ataque">
                  <span
                    className="track-rest"
                    style={{ flex: boss.interval - boss.warn }}
                  >
                    Espera
                  </span>
                  <span className="track-warn" style={{ flex: boss.warn }}>
                    Aviso
                  </span>
                  <b title="Descarga">◆</b>
                </div>
                <div className="ruler">
                  <span>0 s</span>
                  <span>Descarga</span>
                </div>
              </section>
            </div>
            <aside className="inspector">
              <div className="panel-title">
                <h2>
                  <Icon name="tune" />
                  Inspector
                </h2>
              </div>
              <div className="spec-row">
                <div className="spec-icon">
                  <Specimen color={boss.color} />
                </div>
                <div>
                  <h3>Espécimen</h3>
                  <small>Clase polilla</small>
                </div>
              </div>
              <label className="field-label" htmlFor="boss-name">
                Nombre del jefe
              </label>
              <input
                className="name-input"
                id="boss-name"
                maxLength={40}
                value={boss.name}
                onChange={(e) => change("name", e.target.value)}
              />
              <fieldset className="palette">
                <legend>Color del caparazón</legend>
                {colors.map((c, i) => (
                  <button
                    key={c}
                    style={{ background: c }}
                    aria-label={["Coral", "Violeta", "Turquesa", "Ámbar"][i]}
                    aria-pressed={i === boss.color}
                    onClick={() => change("color", i)}
                  >
                    {i === boss.color ? "✓" : ""}
                  </button>
                ))}
              </fieldset>
              <fieldset className="patterns">
                <legend>Patrón de ataque</legend>
                <div>
                  {patterns.map((p, i) => (
                    <button
                      key={p}
                      aria-pressed={i === boss.pattern}
                      onClick={() => change("pattern", i)}
                    >
                      <Icon name={["fan", "ring", "spiral"][i] as IconName} />
                      {p}
                    </button>
                  ))}
                </div>
              </fieldset>
              <Range
                label="Proyectiles"
                id="rays"
                value={boss.rays}
                min={3}
                max={16}
                unit=""
                change={(v) => change("rays", v)}
              />
              <Range
                label="Velocidad"
                id="speed"
                value={boss.speed}
                min={60}
                max={190}
                unit=" px/s"
                change={(v) => change("speed", v)}
              />
              <Range
                label="Intervalo"
                id="interval"
                value={boss.interval}
                min={48}
                max={150}
                unit=" s"
                change={(v) => change("interval", v)}
              />
              <Range
                label="Duración del aviso"
                id="warn"
                value={boss.warn}
                min={6}
                max={42}
                unit=" s"
                change={(v) => change("warn", v)}
              />
              <div className="save-state" role="status">
                <i className={persisted ? "led" : "dim"} />
                {persisted
                  ? "Borrador guardado en este navegador"
                  : !validBoss(boss)
                    ? "Escribe un nombre para compartir"
                    : "Guardado local no disponible"}
              </div>
            </aside>
          </div>
          {err && <p role="alert">{err}</p>}
        </section>
      )}
    </>
  );
}
export function mountStudio(host: HTMLElement, history: boolean) {
  const root = createRoot(host);
  root.render(<Studio history={history} />);
  return () => root.unmount();
}
