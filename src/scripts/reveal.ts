import { noop } from "./motion";

/**
 * Появление текста при прокрутке. Контракт:
 *  [data-reveal]        блок, который проявляется один раз (Statement, этапы метода)
 *  data-reveal-index    необязательно: ступень каскада 0–3 (по умолчанию — порядок на странице по модулю 4)
 * Работает только при <html data-motion="full">. Скрытие в CSS включается атрибутом data-reveal-on,
 * который ставит этот модуль: если скрипт не загрузился, текст остаётся видимым.
 * Не ставьте data-reveal на изображения, заголовок героя и первый экран.
 */
export function initReveal(): () => void {
  const root = document.documentElement;
  if (root.dataset.motion !== "full") return noop;
  const items = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])")];
  if (!items.length) return noop;
  items.forEach((el, i) => el.style.setProperty("--reveal-index", String(Number(el.dataset.revealIndex ?? i % 4))));
  root.setAttribute("data-reveal-on", "");
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      (e.target as HTMLElement).setAttribute("data-revealed", "");
      io.unobserve(e.target);
    }),
    { rootMargin: "0px 0px -10% 0px" },
  );
  items.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
