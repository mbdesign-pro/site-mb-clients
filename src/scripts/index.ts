// Единственная точка входа скриптов: подключается в BaseLayout одним <script>.
// Всё создаётся в astro:page-load и уничтожается в astro:before-swap (иначе слушатели копятся при переходах).
import { applyMotionLevel } from "./motion";
import { initPreloader, applyPreloaderSkip } from "./preloader";
import { initOverlays } from "./overlays";
import { initHeader } from "./header";
import { initHero } from "./hero-slider";
import { initFilter } from "./filter";
import { initSearch } from "./search";
import { initDisclosure } from "./disclosure";
import { initClock } from "./clock";
import { initReveal } from "./reveal";

let cleanups: Array<() => void> = [];

document.addEventListener("astro:after-swap", () => { applyMotionLevel(); applyPreloaderSkip(); });

document.addEventListener("astro:page-load", () => {
  applyMotionLevel();
  // Порядок важен: заставка ставит data-ready, оверлеи — до слайдера (он слушает overlay:change)
  cleanups.push(initPreloader(), initOverlays(), initHeader(), initHero(), initFilter(), initSearch(), initDisclosure(), initClock(), initReveal());
});

document.addEventListener("astro:before-swap", () => {
  cleanups.forEach((fn) => fn());
  cleanups = [];
});
