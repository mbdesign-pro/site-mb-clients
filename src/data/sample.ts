// ЗАГЛУШКИ работ для проверки вёрстки. Подключаются только через src/lib/site-data.ts.
// Настоящие кейсы — в src/content/cases (схема в DESIGN-SYSTEM.md §6.14).
import type { Work } from "./types";
import { directions } from "./directions";

export const sampleWorks: Work[] = Array.from({ length: 6 }, (_, i) => ({
  slug: `proekt-${i + 1}`,
  title: `Проект ${String(i + 1).padStart(2, "0")}`,
  description: "Клиент — одна фраза о задаче проекта.",
  direction: directions[i % 3].slug,
  tone: i,
  kind: i % 3 === 2 ? "concept" : "realized",
}));
