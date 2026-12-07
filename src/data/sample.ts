// ЗАГЛУШКИ для проверки вёрстки. Настоящие кейсы живут в src/content/cases (схема в DESIGN-SYSTEM.md §6.14).
export interface Direction { slug: string; title: string; action: string }
export interface Work { slug: string; title: string; description: string; direction: string; tone: number; kind: "realized" | "concept" }

export const directions: Direction[] = [
  { slug: "upakovka", title: "Упаковка", action: "Смотреть упаковку" },
  { slug: "identika", title: "Айдентика", action: "Смотреть айдентику" },
  { slug: "vitrina", title: "Цифровая витрина", action: "Смотреть витрину" },
];

export const works: Work[] = Array.from({ length: 6 }, (_, i) => ({
  slug: `proekt-${i + 1}`,
  title: `Проект ${String(i + 1).padStart(2, "0")}`,
  description: "Клиент — одна фраза о задаче проекта.",
  direction: directions[i % 3].slug,
  tone: i,
  kind: i % 3 === 2 ? "concept" : "realized",
}));
