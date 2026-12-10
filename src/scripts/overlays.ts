import { noop, tokenMs } from "./motion";

type Name = "menu" | "search";

/**
 * Меню и поиск. Контракт разметки:
 *  кнопка:   [data-overlay-toggle="menu|search"] aria-controls, data-label, data-label-active
 *  оверлей:  [data-overlay="menu|search"]  (открыт — атрибут data-open, закрыт — inert)
 *  фон:      [data-inert-on-overlay]       (main, footer: inert, пока оверлей открыт)
 *  шапка:    [data-header]                 (получает data-overlay-open="menu|search"; имя отличается от data-overlay намеренно)
 * Событие overlay:change {open, name} — его слушает слайдер героя.
 */
export function initOverlays(): () => void {
  const header = document.querySelector<HTMLElement>("[data-header]");
  const overlays = new Map<Name, HTMLElement>();
  document.querySelectorAll<HTMLElement>("[data-overlay]").forEach((el) => overlays.set(el.dataset.overlay as Name, el));
  if (!header || overlays.size === 0) return noop;
  const toggles = [...document.querySelectorAll<HTMLButtonElement>("[data-overlay-toggle]")];
  const behind = [...document.querySelectorAll<HTMLElement>("[data-inert-on-overlay]")];
  let current: Name | null = null;
  let focusTimer = 0;

  function set(name: Name | null, restoreFocus = false) {
    const prev = current;
    current = name;
    overlays.forEach((el, n) => {
      el.toggleAttribute("data-open", n === name);
      el.inert = n !== name;
    });
    toggles.forEach((t) => {
      const on = t.dataset.overlayToggle === name;
      t.setAttribute("aria-expanded", String(on));
      t.setAttribute("aria-label", (on ? t.dataset.labelActive : t.dataset.label) ?? "");
    });
    behind.forEach((el) => { el.inert = name !== null; });
    if (name) header!.dataset.overlayOpen = name;
    else delete header!.dataset.overlayOpen;
    document.dispatchEvent(new CustomEvent("overlay:change", { detail: { open: name !== null, name } }));
    clearTimeout(focusTimer);
    if (name === "search") {
      focusTimer = window.setTimeout(
        () => overlays.get("search")?.querySelector<HTMLInputElement>("[data-search-input]")?.focus({ preventScroll: true }),
        tokenMs("--duration-base", 320) + 20, // после завершения анимации открытия
      );
    }
    if (restoreFocus && prev) toggles.find((t) => t.dataset.overlayToggle === prev)?.focus();
  }

  const onClick = (e: MouseEvent) => {
    const target = e.target as Element;
    const toggle = target.closest<HTMLButtonElement>("[data-overlay-toggle]");
    if (toggle) {
      const name = toggle.dataset.overlayToggle as Name;
      set(current === name ? null : name);
      return;
    }
    if (current && target.closest("[data-overlay] a[href]")) set(null);
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && current) set(null, true); };
  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKey);
  set(null);
  return () => {
    document.removeEventListener("click", onClick);
    document.removeEventListener("keydown", onKey);
    clearTimeout(focusTimer);
  };
}
