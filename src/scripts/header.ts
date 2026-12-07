import { noop } from "./motion";

/**
 * Состояние шапки задаёт <body data-header-mode="...">:
 *   photo — над фото-героем, всегда прозрачная (главная)
 *   case  — прозрачная над героем кейса, белая, когда герой виден менее чем на 25% ([data-header-sentinel])
 *   solid — всегда белая (список работ, текстовые страницы)
 * Шапка закреплена через transition:persist, поэтому режим читается на каждом astro:page-load.
 */
export function initHeader(): () => void {
  const header = document.querySelector<HTMLElement>("[data-header]");
  if (!header) return noop;
  const mode = document.body.dataset.headerMode ?? "solid";
  const apply = (solid: boolean) => header.toggleAttribute("data-solid", solid);
  header.dataset.mode = mode;
  if (mode === "solid") { apply(true); return noop; }
  apply(false);
  const sentinel = document.querySelector("[data-header-sentinel]");
  if (mode !== "case" || !sentinel) return noop;
  const io = new IntersectionObserver(([entry]) => apply(entry.intersectionRatio < 0.25), { threshold: [0, 0.25, 1] });
  io.observe(sentinel);
  return () => io.disconnect();
}
