export async function copyLink(
  url: string,
  field: HTMLInputElement,
  notice: HTMLElement,
) {
  try {
    await navigator.clipboard.writeText(url);
    field.hidden = true;
    notice.textContent = "Enlace copiado.";
  } catch {
    field.hidden = false;
    field.value = url;
    field.select();
    notice.textContent = "Selecciona y copia este enlace.";
  }
}
