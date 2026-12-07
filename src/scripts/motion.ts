// Уровни движения и чтение токенов. Используется всеми модулями.
export type MotionLevel = "full" | "lite" | "none";

export const reduced = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function motionLevel(): MotionLevel {
  if (reduced()) return "none";
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || nav.connection?.saveData;
  return weak ? "lite" : "full";
}

/** ClientRouter заменяет атрибуты <html>, поэтому вызывается и на astro:after-swap, и на astro:page-load */
export function applyMotionLevel(): MotionLevel {
  const level = motionLevel();
  const root = document.documentElement;
  if (level === "none") delete root.dataset.motion;
  else root.dataset.motion = level;
  return level;
}

/**
 * Длительность из CSS-токена в миллисекундах: tokenMs("--duration-autoplay", 5200) → 5200.
 * Браузер нормализует значения: 5200ms приходит как "5.2s", 320ms остаётся "320ms". Разбираем обе единицы.
 */
export function tokenMs(name: string, fallback: number): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const m = raw.match(/^(-?[\d.]+)(ms|s)$/);
  if (!m) return fallback;
  return m[2] === "s" ? parseFloat(m[1]) * 1000 : parseFloat(m[1]);
}

export const noop = (): void => {};
