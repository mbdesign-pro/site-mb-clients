// Единая точка данных для макета и страниц.
// Сейчас getWorks() отдаёт заглушки. Когда в src/content/cases появятся кейсы
// (схема — DESIGN-SYSTEM.md §6.14), замените тело getWorks() на чтение коллекции:
//
//   import { getCollection } from "astro:content";
//   const entries = (await getCollection("cases", ({ data }) => !data.draft)).sort((a, b) => a.data.order - b.data.order);
//   return entries.map((e, i) => ({ slug: e.id, title: e.data.title, description: e.data.summary,
//     direction: e.data.direction, tone: i % 6, kind: e.data.kind, cover: e.data.cover.src, focus: e.data.cover.focus }));
import { directions } from "../data/directions";
import { sampleWorks } from "../data/sample";
import type { Direction, Work } from "../data/types";

export type { Direction, Work };

export const getDirections = (): Direction[] => directions;

export async function getWorks(): Promise<Work[]> {
  return sampleWorks;
}
