import { noop } from "./motion";

/**
 * Поиск в оверлее. Контракт:
 *  [data-search-input]; [data-search-tab="latest|works"] (aria-pressed);
 *  [data-search-rail] > [data-search-item][data-title]; [data-search-empty]
 * «Последние» — обратный порядок, «Работы» — прямой. Фильтр по вхождению в название.
 */
export function initSearch(): () => void {
  const input = document.querySelector<HTMLInputElement>("[data-search-input]");
  const rail = document.querySelector<HTMLElement>("[data-search-rail]");
  if (!input || !rail) return noop;
  const items = [...rail.querySelectorAll<HTMLElement>("[data-search-item]")];
  const tabs = [...document.querySelectorAll<HTMLButtonElement>("[data-search-tab]")];
  const empty = document.querySelector<HTMLElement>("[data-search-empty]");
  let tab = "latest";
  function render() {
    const q = input!.value.trim().toLowerCase();
    let shown = 0;
    items.forEach((el, i) => {
      const ok = !q || (el.dataset.title ?? "").toLowerCase().includes(q);
      el.hidden = !ok;
      el.style.order = String(tab === "latest" ? items.length - i : i);
      if (ok) shown++;
    });
    if (empty) empty.hidden = shown > 0;
    tabs.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.searchTab === tab)));
  }
  const onTab = (e: Event) => {
    const t = (e.target as Element).closest<HTMLButtonElement>("[data-search-tab]");
    if (t) { tab = t.dataset.searchTab ?? "latest"; render(); }
  };
  input.addEventListener("input", render);
  document.addEventListener("click", onTab);
  render();
  return () => { input.removeEventListener("input", render); document.removeEventListener("click", onTab); };
}
