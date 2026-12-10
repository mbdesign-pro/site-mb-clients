// Типы данных сайта. Используются компонентами и src/lib/site-data.ts.
import type { DirectionSlug } from "./directions";

export interface Direction {
  slug: DirectionSlug;
  /** Название направления: меню, герой, фильтр, подвал */
  title: string;
  /** Текст кнопки на герое главной: «Смотреть упаковку» */
  action: string;
}

export interface Work {
  slug: string;
  title: string;
  /** Одна фраза под названием в списке работ */
  description: string;
  direction: DirectionSlug;
  /** 0–5: оттенок серой заглушки, пока нет фото (компонент Media) */
  tone: number;
  kind: "realized" | "concept";
  cover?: ImageMetadata;
  focus?: string;
}
