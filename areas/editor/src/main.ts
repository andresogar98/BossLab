import "./style.css";
import { fromLink, validAttempt, validBoss } from "../../plataforma/src/model";
const app = document.getElementById("app")!;
let cleanup: (() => void) | undefined,
  route = 0;
async function navigate() {
  const id = ++route;
  cleanup?.();
  cleanup = undefined;
  app.replaceChildren();
  const hash = location.hash;
  try {
    if (!hash || hash === "#taller" || hash === "#intentos") {
      const { mountStudio } = await import("./studio");
      if (route === id) cleanup = mountStudio(app, hash === "#intentos");
      return;
    }
    const value = fromLink(hash),
      { mountPlayer } = await import("./player");
    if (id !== route) return;
    if (hash.startsWith("#jugar=") && validBoss(value)) {
      cleanup = mountPlayer(app, value);
      return;
    }
    if (hash.startsWith("#repetir=") && validAttempt(value)) {
      cleanup = mountPlayer(app, value.boss, value);
      return;
    }
    app.innerHTML =
      '<section class="error"><h1>Enlace incompleto</h1><p>Vuelve a copiar el enlace completo del combate o de la repetición.</p><a href="#">Abrir el taller</a></section>';
  } catch {
    if (id === route)
      app.innerHTML =
        '<section class="error"><h1>No se pudo cargar BossLab</h1><button onclick="location.reload()">Volver a intentar</button></section>';
  }
}
window.addEventListener("hashchange", navigate);
void navigate();
