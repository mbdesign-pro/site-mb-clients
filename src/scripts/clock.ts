import { noop } from "./motion";

/** Часы города: <time data-clock data-tz="Asia/Barnaul">. Секунды обновляются раз в секунду, вне доступного дереву текста. */
export function initClock(): () => void {
  const els = [...document.querySelectorAll<HTMLElement>("[data-clock]")];
  if (!els.length) return noop;
  const fmts = new Map<string, Intl.DateTimeFormat>();
  const fmt = (tz: string) => {
    if (!fmts.has(tz)) fmts.set(tz, new Intl.DateTimeFormat("ru-RU", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }));
    return fmts.get(tz)!;
  };
  const tick = () => els.forEach((el) => { el.textContent = fmt(el.dataset.tz ?? "UTC").format(new Date()); });
  tick();
  const id = window.setInterval(tick, 1000);
  return () => clearInterval(id);
}
