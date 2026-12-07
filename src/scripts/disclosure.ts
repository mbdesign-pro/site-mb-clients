import { noop } from "./motion";

/**
 * «Читать дальше» и «+ ещё». Контракт:
 *  кнопка:  [data-disclosure-toggle="<id>"] aria-expanded, data-label-open, data-label-closed
 *  область: [data-disclosure="<id>"] (data-open когда раскрыта; свёрнутая — inert)
 * Высота анимируется через grid-template-rows 0fr → 1fr (см. Disclosure.astro), без измерения высоты в JS.
 */
export function initDisclosure(): () => void {
  const onClick = (e: MouseEvent) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>("[data-disclosure-toggle]");
    if (!btn) return;
    const region = document.querySelector<HTMLElement>(`[data-disclosure="${btn.dataset.disclosureToggle}"]`);
    if (!region) return;
    const open = !region.hasAttribute("data-open");
    region.toggleAttribute("data-open", open);
    region.inert = !open;
    btn.setAttribute("aria-expanded", String(open));
    const label = open ? btn.dataset.labelOpen : btn.dataset.labelClosed;
    if (label) btn.textContent = label;
  };
  document.querySelectorAll<HTMLElement>("[data-disclosure]").forEach((r) => { r.inert = !r.hasAttribute("data-open"); });
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
}
