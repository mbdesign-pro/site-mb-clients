import { noop, reduced, tokenMs } from "./motion";

interface Direction { title: string; action: string; href: string }

/**
 * Слайдер героя. Контракт разметки (HeroSlider.astro):
 *  [data-hero]                      корень; внутри <script type="application/json" data-hero-config> = Direction[]
 *  [data-slide][data-dir][data-idx] слайды (направления × 6), активный — атрибут data-on
 *  [data-thumb][data-dir][data-idx] превью (кнопки); показаны только превью текущего направления
 *  [data-hero-text] [data-hero-title]  блок названия;  [data-hero-action] ссылка-кнопка
 *  [data-hero-pause]                кнопка паузы (WCAG 2.2.2)
 * Поведение: автосмена каждые --duration-autoplay; ручное действие останавливает автосмену;
 * автосмена не идёт при prefers-reduced-motion, в фоновой вкладке и при открытом оверлее.
 */
export function initHero(): () => void {
  const root = document.querySelector<HTMLElement>("[data-hero]");
  if (!root) return noop;
  const cfg: Direction[] = JSON.parse(root.querySelector("[data-hero-config]")?.textContent || "[]");
  const slides = [...root.querySelectorAll<HTMLElement>("[data-slide]")];
  const thumbs = [...root.querySelectorAll<HTMLButtonElement>("[data-thumb]")];
  const text = root.querySelector<HTMLElement>("[data-hero-text]");
  const title = root.querySelector<HTMLElement>("[data-hero-title]");
  const action = root.querySelector<HTMLAnchorElement>("[data-hero-action]");
  const pause = root.querySelector<HTMLButtonElement>("[data-hero-pause]");
  if (!cfg.length || !text || !title || !action) return noop;

  const DUR = tokenMs("--duration-autoplay", 5200);
  const SWAP = tokenMs("--duration-base", 320);
  const noMotion = reduced();
  const perDir = Math.max(...thumbs.map((t) => Number(t.dataset.idx))) + 1;
  let dir = 0, idx = 0;
  let playing = !noMotion;
  let blocked = document.hidden;
  let timer = 0, swapTimer = 0;
  let x0: number | null = null;

  const is = (el: HTMLElement, d: number, i?: number) => Number(el.dataset.dir) === d && (i === undefined || Number(el.dataset.idx) === i);

  function render(freshDir = false) {
    slides.forEach((s) => {
      const on = is(s, dir, idx);
      s.toggleAttribute("data-on", on);
      // экранный диктор видит только активный слайд
      if (on) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true");
    });
    thumbs.forEach((t) => {
      const mine = is(t, dir);
      t.hidden = !mine;
      t.toggleAttribute("data-on", mine && is(t, dir, idx));
      t.setAttribute("aria-current", String(mine && is(t, dir, idx)));
      if (freshDir && mine) {
        t.style.setProperty("--i", t.dataset.idx ?? "0");
        t.setAttribute("data-fresh", "");
        window.setTimeout(() => t.removeAttribute("data-fresh"), 1200);
      }
    });
  }
  function progress() {
    thumbs.forEach((t) => t.querySelector("[data-progress]")?.remove());
    if (!playing || blocked) return;
    const active = thumbs.find((t) => t.hasAttribute("data-on"));
    if (!active) return;
    const bar = document.createElement("i");
    bar.className = "thumb-progress";
    bar.setAttribute("data-progress", "");
    bar.setAttribute("aria-hidden", "true");
    active.append(bar);
  }
  function schedule() {
    clearTimeout(timer);
    if (playing && !blocked) timer = window.setTimeout(next, DUR);
    progress();
  }
  function applyText() {
    title!.textContent = cfg[dir].title;
    action!.textContent = cfg[dir].action;
    action!.href = cfg[dir].href;
  }
  function swapText() {
    clearTimeout(swapTimer);
    if (noMotion) { applyText(); return; }
    text!.setAttribute("data-swap", "");
    action!.setAttribute("data-swap", "");
    swapTimer = window.setTimeout(() => {
      applyText();
      text!.removeAttribute("data-swap");
      action!.removeAttribute("data-swap");
    }, SWAP);
  }
  function go(nd: number, ni: number, manual = false) {
    const changed = nd !== dir;
    dir = nd; idx = ni;
    if (manual) setPlaying(false);
    render(changed);
    if (changed) swapText();
    schedule();
  }
  function next() { idx < perDir - 1 ? go(dir, idx + 1) : go((dir + 1) % cfg.length, 0); }
  function setPlaying(v: boolean) {
    playing = v;
    if (!pause) return;
    pause.dataset.state = v ? "playing" : "paused";
    pause.setAttribute("aria-label", v ? "Остановить смену слайдов" : "Запустить смену слайдов");
  }

  const onThumb = (e: Event) => {
    const t = (e.target as Element).closest<HTMLButtonElement>("[data-thumb]");
    if (t) go(dir, Number(t.dataset.idx), true);
  };
  const onDown = (e: PointerEvent) => { x0 = e.clientX; };
  const onUp = (e: PointerEvent) => {
    if (x0 === null) return;
    const d = e.clientX - x0;
    x0 = null;
    if (Math.abs(d) > 60) go((dir + (d < 0 ? 1 : cfg.length - 1)) % cfg.length, 0, true);
  };
  const onKey = (e: KeyboardEvent) => {
    if (blocked || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
    if ((e.target as Element).closest("input, textarea, select")) return;
    go((dir + (e.key === "ArrowRight" ? 1 : cfg.length - 1)) % cfg.length, 0, true);
  };
  const onPause = () => { setPlaying(!playing); schedule(); };
  const recompute = (overlayOpen = !!document.querySelector("[data-overlay][data-open]")) => {
    blocked = document.hidden || overlayOpen;
    schedule();
  };
  const onVisibility = () => recompute();
  const onOverlay = (e: Event) => recompute((e as CustomEvent<{ open: boolean }>).detail.open);

  root.addEventListener("click", onThumb);
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointerup", onUp);
  pause?.addEventListener("click", onPause);
  document.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);
  document.addEventListener("overlay:change", onOverlay);

  if (pause) { pause.hidden = noMotion; setPlaying(playing); }
  render();
  schedule();
  return () => {
    clearTimeout(timer); clearTimeout(swapTimer);
    root.removeEventListener("click", onThumb);
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("pointerup", onUp);
    pause?.removeEventListener("click", onPause);
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVisibility);
    document.removeEventListener("overlay:change", onOverlay);
  };
}
