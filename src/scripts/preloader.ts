import { motionLevel, tokenMs, noop } from "./motion";


/**
 * Заставка показывается один раз за сессию. Перед ней ставится data-ready на <html>:
 * до этого момента элементы с data-intro скрыты и не анимируются.
 */
const SKIP_ATTR = "data-skip-preloader"; // на <html>; имя не должно совпадать с data-preloader на самой заставке

/** Заставка уже показывалась в этой сессии: ставит флаг на <html>. Вызывается и на astro:after-swap. */
export function applyPreloaderSkip(): void {
  try { if (sessionStorage.getItem("preloader")) document.documentElement.setAttribute(SKIP_ATTR, ""); } catch { /* приватный режим */ }
}

export function initPreloader(): () => void {
  const root = document.documentElement;
  const el = document.querySelector<HTMLElement>("body [data-preloader]");
  const markReady = () => {
    root.dataset.ready = "";
    document.dispatchEvent(new CustomEvent("preloader:done"));
  };

  if (!el) {
    markReady();
    return noop;
  }
  const finish = () => {
    el.remove();
    try { sessionStorage.setItem("preloader", "1"); } catch { /* приватный режим */ }
    markReady();
  };
  if (root.hasAttribute(SKIP_ATTR) || motionLevel() === "none") {
    finish();
    return noop;
  }
  const show = tokenMs("--duration-intro", 2500);
  const out = tokenMs("--duration-handoff", 700); // длительность transition заставки в Preloader.astro
  const t1 = window.setTimeout(() => el.setAttribute("data-out", ""), show);
  const t2 = window.setTimeout(finish, show + out);
  return () => { clearTimeout(t1); clearTimeout(t2); };
}
