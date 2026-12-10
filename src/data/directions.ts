// Направления работы — единственный источник. Слаги используются в адресах (/work/?direction=<slug>),
// в схеме коллекции кейсов (поле direction) и в фильтре. Меняя список, меняйте его только здесь.
import type { Direction } from "./types";

export const directionSlugs = ["upakovka", "identika", "vitrina"] as const;
export type DirectionSlug = (typeof directionSlugs)[number];

export const directions: Direction[] = [
  { slug: "upakovka", title: "Упаковка", action: "Смотреть упаковку" },
  { slug: "identika", title: "Айдентика", action: "Смотреть айдентику" },
  { slug: "vitrina", title: "Цифровая витрина", action: "Смотреть витрину" },
];
