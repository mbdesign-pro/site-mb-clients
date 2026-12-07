import { noop, reduced } from "./motion";

/**
 * Фильтр списка работ. Контракт:
 *  [data-work-list] > [data-direction="<slug>"]   карточки
 *  [data-filter]                                   корень (кнопка + панель), data-open когда панель открыта
 *  [data-filter-toggle]  кнопка «Фильтр»;  [data-filter-panel]  панель;  [data-filter-close]  закрыть
 *  [data-filter-value="all|<slug>"]                пункты (aria-pressed)
 * Значение хранится в адресе: /work/?direction=<slug>. Смена списка — View Transition.
 */
export function initFilter(): () => void {
  const list = document.querySelector<HTMLElement>("[data-work-list]");
  const root = document.querySelector<HTMLElement>("[data-filter]");
  if (!list || !root) return noop;
  const cards = [...list.querySelectorAll<HTMLElement>("[data-direction]")];
  const toggle = root.querySelector<HTMLButtonElement>("[data-filter-toggle]")!;
  const panel = root.querySelector<HTMLElement>("[data-filter-panel]")!;
  const items = [...root.querySelectorAll<HTMLButtonElement>("[data-filter-value]")];

  function setOpen(open: boolean, restoreFocus = false) {
    root!.toggleAttribute("data-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    panel.inert = !open;
    if (open) items.find((b) => b.getAttribute("aria-pressed") === "true")?.focus({ preventScroll: true });
    else if (restoreFocus) toggle.focus();
  }
  function apply(value: string, animate: boolean) {
    const run = () => {
      cards.forEach((c) => { c.hidden = value !== "all" && c.dataset.direction !== value; });
      items.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filterValue === value)));
    };
    if (animate && "startViewTransition" in document && !reduced()) (document as Document & { startViewTransition: (f: () => void) => unknown }).startViewTransition(run);
    else run();
    const url = new URL(location.href);
    if (value === "all") url.searchParams.delete("direction"); else url.searchParams.set("direction", value);
    history.replaceState(history.state, "", url);
  }

  const onClick = (e: MouseEvent) => {
    const t = e.target as Element;
    if (t.closest("[data-filter-toggle]")) { setOpen(true); return; }
    if (t.closest("[data-filter-close]")) { setOpen(false, true); return; }
    const item = t.closest<HTMLButtonElement>("[data-filter-value]");
    if (item) { apply(item.dataset.filterValue ?? "all", true); setOpen(false, true); return; }
    if (root!.hasAttribute("data-open") && !t.closest("[data-filter-panel]")) setOpen(false);
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && root!.hasAttribute("data-open")) setOpen(false, true); };
  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKey);
  setOpen(false);
  const fromUrl = new URL(location.href).searchParams.get("direction");
  if (fromUrl && cards.some((c) => c.dataset.direction === fromUrl)) apply(fromUrl, false);
  return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); };
}
