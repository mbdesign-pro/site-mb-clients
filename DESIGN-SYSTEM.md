# Маргарита Барило — дизайн-система сайта

Версия 2.2 · декабрь 2026 · заголовки Medeo Serif Regular · текст Golos Text Regular · палитра без изменений: белый, чёрный, акцент `#3a84f1`

Состав пакета (пути относительно корня репозитория `barilo_site`, пакет кладётся поверх существующих файлов):

| Файл | Назначение |
|---|---|
| `tokens.json` | Источник правды. DTCG 2025.10: примитивы → семантика (режимы light / ink) → компоненты. 168 алиасов, висячих ссылок нет |
| `src/styles/global.css` | Tailwind v4: `@theme`, режимы, варианты, составные утилиты. Собирается Tailwind 4.3.5 без ошибок и предупреждений |
| `src/assets/fonts/MedeoSerif-Regular.woff2` + `MedeoSerif-LICENSE.txt` | Файл заголовочного шрифта (OFL 1.1) и лицензия. Golos Text подключается через Fontsource, файл не нужен |
| `src/components`, `src/scripts`, `src/layouts`, `src/data` | Реализация компонентов и анимаций на Astro (§11). Проверена сборкой и сценарием в браузере |
| `examples/pages` | Эталонные страницы: главная, список работ, кейс, `/design`. Копируются в `src/pages`, если своих страниц ещё нет |
| `ANIMATIONS.md` | Паспорта анимаций, конечные автоматы, контракты разметки, список известных ошибок. Читать перед любой работой с движением |
| `tests/behavior.e2e.py`, `astro.fonts.example.mjs` | Сценарий проверки поведения; пример блока `fonts` для `astro.config.mjs` |
| `DESIGN-SYSTEM.md` | Этот документ |
| `CHANGELOG.md` | Что изменилось относительно v2.0 и как перенести пакет |
| `.clinerules/design-system.md` | Правила для Cline в VS Code |

Как читать токены в коде: утилиты Tailwind (`bg-surface-page`, `text-fg-muted`, `type-heading-2`) — в разметке; `var(--ds-…)` и `var(--duration-…)` — в `<style>` компонентов и в GSAP. Любой hex, px или произвольное значение `[…]` в `src/components` и `src/pages` — ошибка ревью. Значения в `global.css` и `tokens.json` совпадают; меняя токен, правьте оба файла.

---

## 1. Направление

Основа — артефакт «Маргарита Барило — айдентика и упаковка» и скриншоты madethought.com. Артефакт содержит только интерфейс: упаковок, паттернов, иллюстраций и реальных фото в нём нет, кадры — серые заглушки. Поэтому правила для декора и изображений ниже взяты из системы v2.0 и референса, а не из артефакта.

**Что делает сайт:** работа занимает экран. Белая страница, чёрный набор, полноэкранное фото-герой, лента превью встык, сетка работ с крупными полями. Интерфейс уходит в тень, цвет приносит только фото.

**Настроение:** тихая студия. Серифные заголовки с чуть раскрытым трекингом, спокойный гротеск, длинные пустые поля, медленные плавные смены кадра.

**Правила:**

1. **Фото — главный цвет.** Интерфейс чёрно-белый. Акцент `#3a84f1` работает в четырёх ролях: подчёркивание ссылки, фокус и выделение текста, заливка кнопки при наведении, пометка текущего раздела или вкладки. Крупных синих фонов нет.
2. **Изображения без украшений:** без рамок, теней, скруглений и тонировки. Подпись — под изображением. Единственное исключение: на героях (главная и кейс) заголовок и кнопка лежат поверх фото, и тогда обязательно затемнение `scrim-hero` (§2.3).
3. **Два шрифта, у каждого своя роль** (§5.1). Один вес на заголовки, один на текст.
4. **Скругления только у интерфейса:** 4px у плашек и меток, 6px у кнопок и панели фильтра. У фото ноль.
5. **Честные метки:** «Концепт» для неосуществлённых проектов, «Визуализация» для полок и сцен, собранных нейросетью. Метка стоит рядом с названием и с каждым таким изображением.
6. **Без выдуманных цифр:** результат кейса без подтверждённых данных — текст «Проект в работе: результат появится после запуска».

---

## 2. Дизайн-токены

### 2.1 Архитектура

```
primitive   сырые значения        color.accent.500, font.size.display-hero, duration.autoplay
   ↓ алиасы
semantic    назначение + режимы   color.accent-text (light → accent.600, ink → accent.500)
   ↓ алиасы
component   конкретный компонент  component.button.primary.bg → {semantic.color.surface-inverse}
```

- Формат DTCG 2025.10: цвета `{colorSpace, components, hex}` (с `alpha` у наложений), размеры `{value, unit}`, составные типы `typography`, `shadow`.
- **Режимы.** `$value` семантического цвета — значение для `light`; пара `{light, ink}` в `$extensions["ru.barilo"].modes`. Наложения (`semantic.overlay.*`) одинаковы в обоих режимах.
- **Гибкие значения.** Для кеглей и ритма `$value` — минимум, итоговое `clamp()` — в `$extensions["ru.barilo"].css`. В CSS переносится оно.
- **Трекинг** хранится в `$extensions["ru.barilo"].css.letterSpacing` в `em`: в DTCG нет такой единицы.
- Именование `категория-роль-вариант-состояние`. Названия описывают назначение, а не вид: `fg-secondary`, а не `grey-dark`.

### 2.2 Цвета и контраст

Палитра не менялась по сравнению с v2.0. Контраст посчитан по формуле WCAG 2.2 для каждой пары.

| Роль | Light (белый лист) | Контраст | Ink (чёрная секция) | Контраст |
|---|---|---|---|---|
| `fg-primary` на `surface-page` | `#000000` на `#ffffff` | 21.00 | `#ffffff` на `#000000` | 21.00 |
| `fg-secondary` | `#4d4d4d` | 8.45 | `#b3b3b3` | 10.02 |
| `fg-muted` (подписи, подсказки в полях) | `#6b6b6b` | 5.33 | `#949494` | 6.92 |
| `fg-muted` на `surface-sunken` | `#6b6b6b` на `#f2f2f2` | 4.76 | `#949494` на `#141414` | 6.07 |
| `fg-primary` на `surface-sunken` (плашки, предупреждения) | `#000000` на `#f2f2f2` | 18.76 | `#ffffff` на `#141414` | 18.42 |
| `accent-text` | `#2e6ac1` | 5.32 | `#3a84f1` | 5.75 |
| `accent-text-hover` | `#295ca9` | 6.57 | `#619df4` | 7.64 |
| `accent-text-pressed` | `#234f91` | 8.08 | `#89b5f7` | 10.02 |
| `fg-on-accent` на `accent-fill` | `#000000` на `#3a84f1` | 5.75 | то же | 5.75 |
| `fg-on-accent` на `accent-fill-hover` | `#000000` на `#619df4` | 7.64 | то же | 7.64 |
| `fg-inverse` на `surface-inverse` (кнопка) | `#ffffff` на `#000000` | 21.00 | `#000000` на `#ffffff` | 21.00 |
| `fg-error` | `#b3261e` | 6.54 | `#ff8a80` | 9.20 |
| `fg-error` на `surface-sunken` (значок в предупреждении) | `#b3261e` на `#f2f2f2` | 5.84 | `#ff8a80` на `#141414` | 8.07 |
| `fg-disabled` на `surface-disabled` (исключение WCAG) | `#8a8a8a` на `#f2f2f2` | 3.08 | `#737373` на `#141414` | 3.89 |
| `rule-control` (граница поля, не текст) | `#8a8a8a` | 3.45 | `#737373` | 4.43 |
| `accent-fill`, `focus-ring` (графика) | `#3a84f1` | 3.65 | `#3a84f1` | 5.75 |
| `rule-hairline` (декор) | `#e0e0e0` | 1.32 | `#2a2a2a` | 1.46 |

**Где `#3a84f1` требует поправок:**

- **Белый текст на `#3a84f1` — 3.65:1, не проходит AA.** Текст на синей заливке чёрный (5.75:1): `fg-on-accent`. Белый на синем не используется.
- **Синий мелкий текст на белом — 3.65:1, не проходит.** Для текста есть `accent-text` `#2e6ac1`. Сам `#3a84f1` на белом — подчёркивание, кольцо фокуса, значки (порог 3:1) и текст от 24px.
- **На чёрном `#3a84f1` — 5.75:1**, проходит для любого текста: в ink-секции `accent-text` равен самому акценту.
- **На `surface-sunken` синий — 3.26:1:** только подчёркивание, не текст.
- Красный служебный: текст ошибки поля, значок и линия предупреждения. Не украшение и не второй акцент.
- Зелёного, жёлтого и других статусных цветов в системе нет. Успех — нейтральное предупреждение с галочкой.

### 2.3 Фото и затемнение героя

Текст на героях лежит на неизвестном фото, поэтому затемнение — часть компонента. Токены `semantic.overlay.*`:

| Токен | Значение | Роль |
|---|---|---|
| `scrim-base` | чёрный 30% | общее затемнение героя |
| `scrim-edge` | чёрный 40% | верх и низ героя: под шапкой и лентой превью |
| `scrim-text` | чёрный 25% | локальное затемнение за заголовком и кнопкой (эллипс по центру) |
| `glass-dark` | чёрный 40% + размытие 12px | фон кнопки на фото |
| `glass-veil` | белый 30% | вуаль поверх градиента панели фильтра |

Расчёт для самого светлого кадра (чисто белое фото): заголовок белый на `#868686` — **3.64:1** (крупный текст, порог 3:1); кнопка на `#505050` — **8.06:1**; иконки шапки на `#6b6b6b` — **5.33:1**. Правило приёмки героя: заголовок ≥ 3:1, кнопка и иконки ≥ 4.5:1 на самом светлом кадре набора.

Готовые утилиты: `scrim-hero`, `glass-dark`, `btn-photo`, `mesh-filter`. Цвета градиента `mesh-filter` (`palette-decor-mesh-1…5`) — из артефакта, только для панели фильтра, как цвет интерфейса не используются.

### 2.4 Коллекции

| Коллекция | Значения |
|---|---|
| Шрифты | `display` Medeo Serif · `text` Golos Text; веса `regular` 400 и `ui` 500 |
| Кегли | 18 ступеней, от `caption` 12px до `display-hero` 44→112px (гибко) |
| Трекинг | заголовки и знак +0.025em (25 в Adobe Illustrator); `caps` 0.04em; остальное по таблице §5.3 |
| Отступы | шаг 4px; `gutter` 8→16, `margin` 16→32, `section` 72→160, `section-tight` 40→88, `header` 56→72, `strip` 68→120 (лента превью) |
| Сетка | 4 / 8 / 12 колонок (mobile / md / lg); межколонник = `gutter` |
| Контейнеры | `page` 1920 · `wide` 1440 · `measure` 576 · `narrow` 448 |
| Скругления | `none` 0 · `sm` 4 · `md` 6 · `pill` только точка статуса |
| Линии | `hairline` 1px · `strong` 2px (фокус, рамка кнопки) · `underline` 2px |
| Размытие | `glass` 12px (кнопка на фото) · `panel` 18px (фильтр) |
| Глубина | плоско; тень `sheet` только у баннера cookie |
| Пропорции | `portrait` 4:5 · `pack` 3:4 · `work` 2:3 · `square` 1:1 · `landscape` 3:2 · `wide` 16:9 · `panorama` 21:9 |
| Движение | `micro` 120 · `short` 200 · `base` 320 · `long` 560 · `scene` 900 · `intro` 2500 · `autoplay` 5200 · `drift` 7000 мс; кривые `standard`, `editorial-out`, `in-out`, `exit`; шаг каскада 60 мс |
| Точки | `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536 |
| Слои | filter 45 · menu 55 · header 60 · cookie 65 · toast 70 · preloader 100 · skip 110 |

Шапка (60) выше меню (55): иконка меню остаётся доступной под оверлеем.

### 2.5 Правила изображений

| Правило | Значение |
|---|---|
| Карточка работы | `aspect-work` 2:3, `frame-image`, фокус кадра в данных (`focus: "50% 40%"`) |
| Карточка в ленте поиска | `aspect-pack` 3:4, ширина `min(9.5rem, 40vw)` (утилита `rail`) |
| Превью на герое | ячейка ленты `grid-thumbs`, `object-fit: cover`, высота `h-strip` |
| Упаковка в полный рост | `aspect-pack` 3:4, `frame-contain` на `surface-sunken` — упаковку не обрезать |
| Карточка маркетплейса | `aspect-square` — показывать в реальном размере миниатюры |
| Полка, сцена | `aspect-landscape` 3:2 или `aspect-panorama` 21:9, в край полосы |
| Подпись | `type-caption`, `fg-muted`, под изображением: «01 — Лицевая панель, масштаб 1:1» |
| Метки честности | `badge` + «Концепт» / «Визуализация» (§6.8) |
| Запрещено | скругления и тени у фото, цветные рамки, текст поверх фото вне героев, затухание при загрузке, сжатие ниже `quality: 80` |

---

## 3. Тема Tailwind v4

Файл `src/styles/global.css`. Что в нём:

1. **Сброс стандартной темы** (`--color-*: initial` и т. д.): утилит мимо системы не существует.
2. **Примитивы в `@theme static`**: палитра `--palette-*`, линии, размытие, длительности, слои, размеры компонентов. Их читает GSAP.
3. **Токены утилит в `@theme`**: шрифты, ритм (`py-section`, `px-margin`, `gap-gutter`, `h-header`, `h-strip`), контейнеры (`max-w-measure`), пропорции, кривые, скругления, `tracking-caps`.
4. **Кегли в `@theme static`** с `--line-height`, `--letter-spacing`, `--font-weight`.
5. **Семантика в `@theme inline`**: `--color-fg-primary: var(--ds-fg-primary)`. Внутри `[data-section="ink"]` тот же класс даёт светлый текст без `dark:`.
6. **Варианты:** `ink:`, `hocus:`, `current:`, `selected:`, `revealed:`, `motion-lite:`.
7. **Составные утилиты:**

| Группа | Утилиты |
|---|---|
| Типографика | `type-display-hero`, `-display-xl`, `-display-l`, `-statement`, `-heading-1/2/3`, `-wordmark`, `-lead`, `-body-l/m/s`, `-caption`, `-overline`, `-button`, `-input`, `-navigation`, `-numeral` |
| Макет | `container-page`, `container-wide`, `section-rhythm`, `section-rhythm-tight`, `grid-editorial`, `grid-thumbs`, `grid-work`, `rail` |
| Линии и ссылки | `rule-hairline`, `rule-hairline-b`, `rule-strong`, `link-editorial`, `nav-link` |
| Изображения | `frame-image`, `frame-contain`, `scrim-hero`, `glass-dark`, `mesh-filter`, `preloader-glow`, `slide` |
| Кнопки | `btn` + `btn-sm` / `btn-lg` + `btn-primary` / `btn-accent` / `btn-secondary` / `btn-ghost` / `btn-photo` |
| Поля | `field`, `field-label`, `field-control`, `field-textarea`, `field-error`, `check` |
| Прочее | `alert`, `alert-error`, `chip`, `badge`, `tab`, `overlay`, `sheet`, `tap-target` |

`html` задаёт `font-synthesis: none`: у Medeo Serif один вес, поддельный жирный и курсив не рисуются.

**Проверка перед коммитом и в CI:**

```bash
# hex, px и произвольные значения запрещены в компонентах, страницах и макетах
! grep -rEn '#[0-9a-fA-F]{3,8}\b|\[[0-9.]+(px|rem|em)\]|style="[^"]*(px|#)' src/components src/pages src/layouts
```

---

## 4. Режимы и переменные

Режим задаётся атрибутом секции: `<section data-section="ink">`.

| Переменная | light (`:root`) | ink (`[data-section="ink"]`) |
|---|---|---|
| `--ds-surface-page` | white | black |
| `--ds-surface-sunken` / `surface-disabled` | neutral-50 | neutral-900 |
| `--ds-surface-inverse` | black | white |
| `--ds-surface-accent` | accent-500 | accent-500 |
| `--ds-fg-primary` / `secondary` / `muted` | black / neutral-700 / neutral-600 | white / neutral-200 / neutral-300 |
| `--ds-fg-inverse` / `fg-on-accent` | white / black | black / black |
| `--ds-fg-disabled` | neutral-400 | neutral-500 |
| `--ds-accent-fill` / `hover` / `pressed` | accent-500 / 400 / 300 | accent-500 / 400 / 300 |
| `--ds-accent-text` / `hover` / `pressed` | accent-600 / 700 / 800 | accent-500 / 400 / 300 |
| `--ds-rule-hairline` / `strong` / `control` | neutral-100 / black / neutral-400 | neutral-800 / white / neutral-500 |
| `--ds-focus-ring` | accent-500 | accent-500 |
| `--ds-fg-error` | red-600 | red-300 |
| `--ds-scrim-*`, `--ds-glass-*` | одинаковы в обоих режимах | |

Ink-секция сама задаёт `background-color`, `color` и `color-scheme: dark`.

Чтение токенов из GSAP — одной функцией:

```ts
// src/scripts/tokens.ts
const css = () => getComputedStyle(document.documentElement);
export const token = (name: string) => css().getPropertyValue(name).trim();
// Браузер нормализует длительности: 5200ms приходит как "5.2s", 320ms остаётся "320ms". Возвращает секунды (для GSAP)
export const ms = (name: string): number => {
  const m = token(name).match(/^(-?[\d.]+)(ms|s)$/);
  return !m ? NaN : m[2] === "s" ? parseFloat(m[1]) : parseFloat(m[1]) / 1000;
};

export const EASE = {
  standard: "M0,0 C0.2,0 0,1 1,1",
  editorialOut: "M0,0 C0.16,1 0.3,1 1,1",
  inOut: "M0,0 C0.65,0 0.35,1 1,1",
} as const;
```

---

## 5. Типографическая система

### 5.1 Роли шрифтов и сочетание

| Шрифт | Где | Где нельзя |
|---|---|---|
| **Medeo Serif Regular** (400) | Все заголовки: `display-*`, `statement`, `heading-1…3`, знак «Маргарита Барило» (`wordmark`), список направлений в меню, поле поиска | Тело текста, кнопки, подписи, поля, таблицы, цены. Жирный, курсив, `font-weight` ≠ 400 |
| **Golos Text Regular** (400) | Всё остальное: `lead`, `body-*`, `caption`, `overline`, `button`, `input`, `navigation`, `numeral` | Заголовки уровней h1–h3 |

Правила сочетания:

1. Серифом набирается всё, что структурно является заголовком; всё, что читается или нажимается, — гротеском.
2. В одной строке шрифты не смешиваются. Исключение — знак «Маргарита Барило» рядом с гротесковой подписью на заставке.
3. Наименьший кегль серифа — 18px (`heading-3`). Мельче серифа нет.
4. Прописные: серифом только `wordmark`; гротеском только `overline` и названия карточек работ (`type-body-m` + `uppercase tracking-caps`).
5. Вес 500 у Golos Text (`font.weight.ui`) используется только в `button`, `navigation`, `overline` и `numeral`. Чтобы набирать всё Regular, поставьте 400 в `primitive.font.weight.ui` и `--font-weight-ui`.
6. Серифный акцент в тексте (курсив, цвет) не применяется: у шрифта нет курсива, цвет — зона акцента.

Medeo Serif проверен: в файле есть вся кириллица (А–я, Ё, ё), «», —, №, ₽, ’, цифры; доступны `lnum`, `onum`, `tnum`, `pnum`, `case`. Обе гарнитуры под SIL OFL 1.1.

### 5.2 Межбуквенное расстояние

В Adobe Illustrator трекинг измеряется в тысячных долях кегля. **25 = 0.025em.** В `global.css` и токенах это `letter-spacing: 0.025em` у всех серифных стилей. Оно положительное и растёт вместе с кеглем, поэтому на герое (112px) это ≈ 2.8px, на мобильном заголовке (28px) ≈ 0.7px. Проверка на 360px: самое длинное слово заголовка должно помещаться в строку шириной 328px без переноса.

### 5.3 Подключение шрифтов

```js
// astro.config.mjs
import { defineConfig, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://<домен>",
  vite: { plugins: [tailwindcss()] },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Medeo Serif",
      cssVariable: "--ff-display",
      fallbacks: ["Georgia", "Times New Roman", "serif"],
      options: {
        variants: [{ src: ["./src/assets/fonts/MedeoSerif-Regular.woff2"], weight: 400, style: "normal", display: "swap" }],
      },
    },
    {
      provider: fontProviders.fontsource(),
      name: "Golos Text",
      cssVariable: "--ff-text",
      weights: ["400 500"],
      styles: ["normal"],
      subsets: ["cyrillic", "latin"],
      fallbacks: ["Arial", "system-ui", "sans-serif"],
    },
  ],
});
```

```astro
---
// src/components/seo/Head.astro
import { Font } from "astro:assets";
---
<Font cssVariable="--ff-display" preload />
<Font cssVariable="--ff-text" preload={[{ subset: "cyrillic" }]} />
```

Вес файлов: Medeo Serif 54 КБ (кириллица и латиница в одном файле); Golos Text, вариативный: кириллица 22 КБ, латиница 38 КБ. Предзагрузка: Medeo Serif целиком, Golos Text только кириллица (≈ 76 КБ). Если Astro не примет диапазон `"400 500"`, замените на `["100 900"]`: файл вариативный и тот же. У Golos Text нет веса 300 в Google Fonts, поэтому в системе его нет.

### 5.4 Шкала

Кегль 360 → 1440px. Межстрочность и трекинг — в токенах.

| Утилита | Шрифт | Кегль | Интерлиньяж | Трекинг | Где |
|---|---|---|---|---|---|
| `type-display-hero` | Medeo Serif | 44 → 112 | 1.0 | +0.025em | Заставка, заголовок героя кейса |
| `type-display-xl` | Medeo Serif | 44 → 104 | 1.02 | +0.025em | Название направления на герое главной |
| `type-display-l` | Medeo Serif | 32 → 72 | 1.05 | +0.025em | Крупные заголовки секций, «Следующий кейс», призыв в подвале |
| `type-statement` | Medeo Serif | 28 → 64 | 1.1 | +0.025em | Блок-утверждение |
| `type-heading-1` | Medeo Serif | 28 → 48 | 1.1 | +0.025em | Разделы кейса, пункты списка направлений в меню, поле поиска |
| `type-heading-2` | Medeo Serif | 22 → 32 | 1.2 | +0.025em | Название услуги, строка списка |
| `type-heading-3` | Medeo Serif | 18 → 22 | 1.3 | +0.025em | Вопрос FAQ, название этапа |
| `type-wordmark` | Medeo Serif, ПРОПИСНЫЕ | 22 | 1.1 | +0.025em | Знак «Маргарита Барило» в шапке |
| `type-lead` | Golos Text 400 | 18 → 26 | 1.3 | −0.01em | Подзаголовок, лид кейса |
| `type-body-l` | Golos Text 400 | 18 | 1.55 | 0 | Текст кейса на широком экране |
| `type-body-m` | Golos Text 400 | 16 | 1.55 | 0 | Основной текст, описания, плашки |
| `type-body-s` | Golos Text 400 | 14 | 1.5 | 0 | Примечания, сообщения об ошибках |
| `type-caption` | Golos Text 400 | 12 | 1.4 | +0.01em | Подписи к изображениям, подписи полей |
| `type-overline` | Golos Text 500, ПРОПИСНЫЕ | 12 | 1.3 | +0.06em | Метки «Концепт», «Визуализация» |
| `type-button` | Golos Text 500 | 17 | 1.1 | +0.005em | Кнопки |
| `type-input` | Golos Text 400 | 16 | 1.4 | 0 | Текст в полях (16px: iOS не увеличивает страницу при фокусе) |
| `type-navigation` | Golos Text 500 | 17 | 1.2 | +0.005em | Пункты меню, вкладки |
| `type-numeral` | Golos Text 500, табличные цифры | 14 | 1.1 | +0.02em | Цены, годы, часы |

Кегли заданы в `rem + vw`: при увеличении страницы до 200% текст растёт (WCAG 1.4.4). Максимальная длина строки текста — `max-w-measure` (36rem, ≈ 62 знака Golos Text 16px). Заголовки: `text-wrap: balance`, без переносов; в тексте автоматические переносы.

### 5.5 Правила русского набора

- Типограф при сборке: пакет `typograf` (MIT) через remark-плагин для Markdown и как функция для строк: неразрывные пробелы после предлогов и союзов, перед тире, между числом и единицей («15 000 ₽»), «ёлочки», длинное тире.
- `lang="ru"` на `<html>` обязателен.
- Цифры в ценах, годах и часах табличные (`type-numeral`).
- Прописные только в `wordmark`, `overline` и названиях карточек работ.
- Иноязычные названия брендов — `<span lang="en">`.

---

## 6. Библиотека компонентов

Все компоненты — нативные `.astro`, без React. Пропсы — интерфейс TypeScript `Props`. Внутри только утилиты и `var(--…)`. Тексты на русском.

```
src/components/
  layout/   SiteHeader, Overlay, SiteFooter, Section, Container, Preloader
  ui/       Button, TextLink, Badge, Chip, Tabs, Alert, Field, Checkbox, Radio, Accordion, Icon, Breadcrumbs
  blocks/   HeroSlider, WorkCard, WorkGrid, FilterPanel, SearchPanel, Statement, ServiceList, ServiceDetail,
            MethodStages, About, Cta, ContactForm, CookieBanner
  case/     CaseHero, CaseSection, Figure, NextCase
  seo/      Head, JsonLd
```

Источник значений для групп 6.2–6.9 — артефакт «Маргарита Барило — айдентика и упаковка»; их размеры даны точно. Группы 6.10–6.13 перенесены из v2.0, переоформлены под новые шрифты и радиусы.

Не включены по решению: Select, Switch, Tooltip, Modal, Pagination, Testimonial, Gallery, Product Card, Destructive-кнопка. Их нет ни в артефакте, ни в референсе; добавляются отдельным запросом.

### 6.1 `Button`

```ts
interface Props {
  href?: string;                                          // есть href → <a>, нет → <button>
  type?: "button" | "submit";
  variant?: "primary" | "accent" | "secondary" | "ghost" | "link" | "photo";
  size?: "sm" | "md" | "lg";                              // по умолчанию md
  intent?: "discuss" | "estimate" | "audit";              // подставляет текст и ссылку
  loading?: boolean;
  disabled?: boolean;
}
```

| Вариант | Класс | Вид | Где |
|---|---|---|---|
| `primary` | `btn btn-primary` | чёрная заливка, белый текст; наведение — синяя заливка и чёрный текст | Главное действие. **Одна на экран** |
| `accent` | `btn btn-accent` | синяя заливка, чёрный текст | Редко: финальный призыв, когда нужен цвет |
| `secondary` | `btn btn-secondary` | рамка 2px, прозрачная; наведение — инверсия | Вторичное действие |
| `ghost` | `btn btn-ghost` | без заливки и рамки; при наведении синее подчёркивание | Третичное действие рядом с кнопкой |
| `link` | `link-editorial` | текст с синим подчёркиванием, без отступов | Ссылки в тексте и «Смотреть все работы» |
| `photo` | `btn btn-photo` | тёмное стекло, белый текст; наведение — синяя заливка | Только на героях поверх фото |

Размеры: `sm` 40px / `md` 48px / `lg` 56px; горизонтальные поля 20 / 24 / 32px; скругление 6px; шрифт `type-button`. Зона нажатия не меньше 44px: `sm` внутри строки получает `tap-target`.

| Состояние | Поведение |
|---|---|
| default | по таблице вариантов |
| hover | только на устройствах с мышью (`@media (hover: hover)`), 200 мс |
| focus-visible | кольцо 2px `focus-ring`, смещение 3px, везде одинаково |
| active | заливка `accent-fill-pressed`, текст чёрный |
| disabled | `disabled` или `aria-disabled="true"`: фон `surface-disabled`, текст `fg-disabled`, курсор `not-allowed`, без реакции на наведение |
| loading | `aria-busy="true"`, текст «Отправляю…», ширина не меняется, нажатия блокируются |

| intent | Текст | Куда ведёт |
|---|---|---|
| `discuss` | «Обсудить задачу» | `/contacts#form`, тема «Обсудить продукт» |
| `estimate` | «Получить оценку проекта» | `/contacts#form`, тема «Оценка проекта» |
| `audit` | «Заказать аудит упаковки» | `/audit` |

Стрелок «→» в кнопках нет.

### 6.2 `SiteHeader`

Фиксированная шапка, три колонки: поиск слева, знак по центру, меню справа. Высота `h-header` (56→72px).

- **Над фото** (главная, герой кейса): прозрачная, иконки белые, знак скрыт (`opacity: 0`).
- **На белом** (список работ, меню, поиск, кейс после прокрутки 75% высоты экрана): фон `surface-page`, текст `fg-primary`, знак виден. Смена цвета и фона 320 мс.
- Знак: «Маргарита Барило» в две строки, `type-wordmark`, по центру, ссылка на главную.
- Иконки в зоне 44×44. Поиск: круг с хвостом; меню: две линии 20px, зазор 6px; в открытом оверлее обе иконки превращаются в крестик. `aria-label`: «Поиск», «Закрыть поиск», «Меню», «Закрыть меню»; `aria-expanded` у меню.
- Отступы по краям `px-margin`; на оверлее шапка остаётся поверх (слой 60 над меню 55).

### 6.3 `Preloader`

Показывается один раз при загрузке главной, 2.5 с (`duration.intro`).

- Фон `surface-page`, слой 100. По центру знак «Маргарита Барило» (`type-display-hero`, прописные, две строки) и подпись «Айдентика и упаковка» (`type-body-m`), отступ между ними 24px.
- Снизу поднимается серый градиент высотой 38% (`preloader-glow`, 1.9 с, `in-out`). Знак выезжает за 0.9 с, подпись с задержкой 0.6 с.
- Выход: заставка поднимается на 32px и растворяется за 0.7 с, затем удаляется из DOM; элементы героя появляются каскадом (`data-intro`, шаг 60 мс).
- При `prefers-reduced-motion: reduce` заставки нет.
- Закрытая заставка не должна ловить фокус: `aria-hidden="true"`.

### 6.4 `HeroSlider` (первый экран главной)

```ts
interface Props {
  directions: { slug: string; title: string; action: string; slides: { src: ImageMetadata; alt: string }[] }[]; // 3 направления × 6 слайдов
}
```

- Герой на всю высоту окна (`100dvh`, не ниже 32rem), фон чёрный, текст белый.
- **Слайды:** `slide` с атрибутом `data-on`, наложены друг на друга; смена — перекрёстное затухание 900 мс (`in-out`) и медленный наезд фона 1.07 → 1 за 7 с.
- **Затемнение:** `scrim-hero` поверх слайдов (§2.3).
- **Название направления:** по центру, на 44% высоты, `type-display-xl`, центрирование. Смена направления: затухание вверх 320 мс, смена текста, появление.
- **Кнопка:** `btn btn-md btn-photo`, по центру, над лентой превью на 36px. Текст «Смотреть упаковку» / «Смотреть айдентику» / «Смотреть витрину». Ведёт в список работ, отфильтрованный по направлению.
- **Лента превью:** `grid-thumbs`, 6 ячеек встык у нижнего края, `h-strip`. Неактивные затемнены `scrim-text`. На активной белая линия 2px по верхнему краю заполняется за 5.2 с (`duration.autoplay`).
- **Смена слайдов:** автоматически каждые 5.2 с: сначала 6 слайдов направления, затем следующее направление. Нажатие на превью переходит к нему; горизонтальный свайп более 60px или стрелки клавиатуры переключают направление.
- **Доступность карусели (WCAG 2.2.2):** кнопка паузы `CarouselControl` — 44×44, `glass-dark`, справа над лентой превью, `aria-label` «Остановить смену слайдов» / «Запустить смену слайдов». Автосмена останавливается после любого ручного действия (кнопка «Запустить смену слайдов» возобновляет её), при `prefers-reduced-motion: reduce`, в фоновой вкладке и при открытом оверлее. `h1` страницы скрыт визуально (`sr-only`), название направления — `h2`.

### 6.5 `Overlay`: меню и поиск

Полноэкранный белый оверлей (`overlay`), слой 55, открывается атрибутом `data-open`; закрытый — `inert`. Открытие 320 мс: прозрачность и сдвиг вниз на 20px. Пункты каскадом `rise-in` с шагом 40 мс. Закрытие по Esc, повторному нажатию на иконку, переходу по ссылке.

**Меню:**

1. Ряд ссылок `type-navigation`: «Услуги», «Метод», «Обо мне», «Контакты». Зазор 28px, внизу линия 1px `fg-primary`.
2. Список направлений `type-heading-1`, интерлиньяж 1.6: «Упаковка», «Айдентика», «Цифровая витрина». При наведении синее подчёркивание. Ссылка ведёт в список работ с фильтром.
3. «Все работы», отступ 32px сверху, `type-heading-1`.
4. Внизу контакты «Телеграм», «Почта», `fg-muted`, `type-body-m`.
5. Единственная `primary`-кнопка «Обсудить задачу» — только на страницах, где нет другой (например, кейс).

**Поиск:**

1. Поле `type-heading-1`, линия 1px `fg-primary`, при фокусе 2px синяя; подсказка «Что вы ищете?» цветом `fg-muted`, подпись для экранных дикторов через `aria-label`.
2. Вкладки `Tabs`: «Последние» и «Работы», `type-navigation`.
3. Горизонтальная лента карточек `rail`: карточка шириной `min(9.5rem, 40vw)`, `aspect-pack`, под ней название `type-body-m`, `fg-secondary`. Лента фильтруется по тексту.
4. Ссылка «Смотреть все работы» справа, `link-editorial`; линия 1px; подпись «Направления» и плашки `Chip`.

### 6.6 `WorkGrid` и `WorkCard`

```ts
interface Props { slug: string; title: string; description: string; direction: string; cover: { src: ImageMetadata; alt: string; focus?: string } }
```

- `grid-work`: 2 колонки; от `lg` — 3. Поля по сторонам `clamp(1.5rem, 8vw, 6rem)`, промежутки 52 × 40px (на `lg` 80 × 64px). Контейнер не шире `container-wide`.
- Обложка `aspect-work` 2:3, `frame-image`, без скруглений.
- Под обложкой по центру: название `type-body-m` + `uppercase` + `tracking-caps`; ниже, через 10px, описание `type-body-m`, `text-wrap: balance`.
- Карточка — одна ссылка. Наведение: синее подчёркивание названия, обложка не меняется.
- Переход в кейс: обложка перетекает в главное изображение (`view-transition-name: cover`, 700 мс, `editorial-out`).

### 6.7 `FilterPanel`

- Кнопка: в центре внизу окна, 44px высотой, радиус 6px, фон `mesh-filter`, текст «Фильтр» + шеврон, слой 45; на странице списка работ.
- Панель: раскрывается из кнопки (прозрачность и масштаб 0.92 → 1 за 320 мс), ширина `min(20.5rem, 82vw)`, высота не более 72dvh, радиус 6px, фон `mesh-filter`.
- Содержимое по центру: подпись «Направления» (`type-body-m`, `fg-primary`), пункты «Все» / «Упаковка» / «Айдентика» / «Цифровая витрина» (`type-navigation`, каждый 44px высотой, выбранный подчёркнут), подпись «Услуги» и пункты. Внизу «Фильтр» со стрелкой вверх закрывает панель.
- Подписи панели чёрные: `#4d4d4d` на тёмной части градиента даёт 3.57:1 и не проходит.
- Выбор фильтра обновляет список с перекрёстным затуханием.

### 6.8 `Tabs`, `Chip`, `Badge`

- **Tabs** (`tab`): `type-navigation`, 44px; неактивная `fg-muted`, активная `fg-primary` + линия 2px `accent-fill` снизу; `aria-pressed` или `aria-selected`.
- **Chip / Tag** (`chip`): плашка `surface-sunken`, радиус 4px, `type-body-m`, высота не меньше 44px; наведение — синяя линия 2px снизу. Ссылка на направление.
- **Badge** (`badge` + `type-overline`): метка с рамкой 1px и радиусом 4px. «Концепт» — неосуществлённый проект; «Визуализация» — полки и сцены, собранные нейросетью; «Новое» — то же с синей точкой 6px. Метка стоит рядом с названием и с каждым таким изображением.

### 6.9 `CaseHero`, `CaseSection`, `Figure`, `NextCase`

Страница кейса собирается из данных без правки компонентов. Порядок разделов фиксирован схемой (§6.14): Контекст, Задача, Категория, Принцип, Дизайн, Полка и цифровая витрина, Результат.

- **CaseHero:** `100dvh`, фото на весь экран (`view-transition-name: cover`), `scrim-hero`, по центру название `type-display-hero` (не шире 16 знаков в строке) и строка «Направление · год» `type-body-m` в прописных `tracking-caps` + `Badge` при необходимости. Шапка прозрачная до прокрутки.
- **Факты:** четыре колонки (две на мобильном): Клиент · Направление · Год · Что сделано; подпись `type-caption` `fg-muted`, значение `type-body-m`.
- **CaseSection:** сверху линия 1px; на `lg` две колонки 1fr / 2fr: слева `type-heading-1`, справа текст `type-body-l`, `fg-secondary`, не шире `max-w-measure`. Изображения занимают обе колонки; 2 в ряд от `md`.
- **Figure:** `ratio`, `fit` (`cover` → `frame-image`, `contain` → `frame-contain`), подпись `type-caption`, `Badge` для концепта и визуализации. Первое изображение кейса — `priority`.
- **Результат:** без подтверждённых данных — «Проект в работе: результат появится после запуска». `metrics` без `source` не принимается.
- **NextCase:** ink-секция, по центру подпись «Следующий кейс» (`type-overline`, `fg-muted`), название `type-display-l`, кнопка `primary` «Получить оценку проекта» (в ink-секции цвета меняются местами сами).
- Разметка: `<article>`, Schema.org `CreativeWork` + `BreadcrumbList`.

### 6.10 `Field`: Input, Textarea, Checkbox, Radio

Поля — нижняя линия, без рамки и заливки. Подпись всегда над полем, плейсхолдер — только подсказка.

| Часть | Правило |
|---|---|
| `field-label` | `type-caption`, `fg-muted`, над полем; у обязательных полей слово «обязательно», а не только звёздочка |
| `field-control` (Input) | высота 56px, линия 1px `rule-control`, текст `type-input`; плейсхолдер `fg-muted` (5.33:1) |
| Textarea | `field-control field-textarea`, минимум 8rem, растягивается по вертикали |
| focus | линия 2px `focus-ring` |
| error | `aria-invalid="true"`: линия 2px `fg-error`; под полем `field-error` со значком и словами «Укажите почту или ник в Телеграме», связано через `aria-describedby`. Проверка при уходе с поля и при отправке |
| disabled | текст `fg-disabled`, линия `rule-hairline` |
| Checkbox / Radio | нативный элемент `check` 24px, цвет `fg-primary`; нажимается вместе с подписью, строка не ниже 44px; `fieldset` + `legend` у группы radio |

Поля формы обращения: «Как к вам обращаться» (обязательно), «Почта или Телеграм» (обязательно), тема (radio: «Обсудить продукт» / «Оценка проекта» / «Аудит упаковки»), «Расскажите о продукте» (textarea), «Ссылка на продукт или карточку», согласие на обработку данных (checkbox, обязательно). Антиспам: скрытое поле и проверка времени заполнения на сервере; без капчи. Без JS форма работает как обычная отправка.

### 6.11 `Alert`

```ts
interface Props { kind?: "neutral" | "error"; title?: string; role?: "status" | "alert" }
```

Блок со сплошным фоном `surface-sunken`, слева линия 2px, радиус 0, отступы 16×20px, текст `type-body-m`, чёрный.

| Вид | Линия | Значок | Где |
|---|---|---|---|
| `neutral` | `accent-fill` | галочка или информация, `currentColor` | Успех отправки формы («Спасибо, получила. Отвечу в течение рабочего дня — обычно с вопросами о продукте и сроках»), справочные сообщения. `role="status"` |
| `error` | `fg-error` | знак ошибки `fg-error` | «Не получилось отправить. Напишите напрямую: почта · Телеграм». Введённые данные сохраняются. `role="alert"` |

Цвет несёт только линия и значок; смысл всегда продублирован словами. При появлении фокус переходит на предупреждение (`tabindex="-1"`).

### 6.12 `Accordion`, `CookieBanner`, `Breadcrumbs`, `SiteFooter`

- **Accordion** (FAQ): нативные `<details>/<summary>`. Вопрос `type-heading-3`, значок «+» поворачивается в «×» (CSS, 200 мс), ответ `type-body-m`, не шире `max-w-measure`. Между вопросами `rule-hairline`. Schema.org `FAQPage` только там, где вопросы видны.
- **CookieBanner:** лист `sheet`, радиус 6px, в правом нижнем углу (`max-w-narrow`), на мобильном на всю ширину снизу, слой 65. Текст: «Сайт использует cookie и сервисы аналитики, чтобы понимать, какие разделы полезны. Подробнее — в политике обработки данных». Две кнопки равного веса `secondary`: «Принять» и «Только необходимые». Счётчики загружаются после выбора; «Настройки cookie» в подвале открывает баннер снова. `role="region"`, без ловушки фокуса, без анимации и только после полной загрузки.
- **Breadcrumbs:** `type-body-s`, `fg-muted`, разделитель «/», последний элемент `aria-current="page"`; ссылки `nav-link`; Schema.org `BreadcrumbList`. На главной нет.
- **SiteFooter:** ink-секция. Призыв `type-display-l` «Расскажите о продукте — предложу формат работы», кнопка `primary` «Обсудить задачу»; ниже 4 колонки на `lg`: направления, услуги, навигация, контакты; реквизиты ИП; «Политика обработки данных», «Настройки cookie», год. Заголовки колонок — `type-overline`.

### 6.13 Блоки содержания (перенесены из v2.0)

- **Statement:** `type-statement` на колонках 1–10 `grid-editorial`, две ссылки `link-editorial` под ним. Текст: что делаю и для кого, в одно-три предложения.
- **ServiceList:** строки на `rule-hairline`: название `type-heading-2`, описание `type-body-s`, цена «от 50 000 ₽» `type-numeral` справа, вся строка — ссылка. Аудит упаковки — первой строкой с подписью «Недорогой первый шаг».
- **ServiceDetail:** заголовок и цена → «Для кого» → «Что входит» → **«Что не входит»** (обязательный блок) → «Как идёт работа» → «Сроки» с оговоркой «сроки уточняются после оценки материалов» → FAQ → призыв. Schema.org `Service`.
- **MethodStages:** `short` — 8 шагов лентой на `lg+`, списком на мобильном; `full` — таблица «Что делаю / Что даёте вы / Контрольная точка / Срок», на мобильном карточки `<dl>`. Номера оправданы порядком этапов: `type-numeral`, `type-heading-3`. Единственная GSAP-сцена: линия 2px `accent-fill` по ленте на `lg+`.
- **About:** портрет `aspect-portrait` без обработки, текст в `max-w-measure`, полоса фактов на линейках. Schema.org `Person`.
- **Cta:** `type-display-l`, одна кнопка `primary` (или `accent`).

Каждый блок: заголовок серифом, подписи и интерфейс гротеском; максимум одна `primary`-кнопка на экран.

### 6.14 Данные: схема коллекций

Без изменений относительно v2.0. Значения `discipline` совпадают с направлениями в меню и герое.

```ts
// src/content.config.ts
import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const figure = (image: () => z.ZodTypeAny) =>
  z.object({
    src: image(),
    alt: z.string().min(10),
    caption: z.string().optional(),
    ratio: z.enum(["portrait", "pack", "square", "landscape", "wide", "panorama"]).default("landscape"),
    fit: z.enum(["cover", "contain"]).default("cover"),
    label: z.enum(["concept", "visualization"]).optional(),
  });

const cases = defineCollection({
  loader: glob({
    pattern: "*/index.md",
    base: "./src/content/cases",
    generateId: ({ entry }) => entry.replace(/\/index\.md$/, ""),
  }),
  schema: ({ image }) => {
    const section = z.object({ text: z.string().min(1), figures: z.array(figure(image)).default([]) });
    return z.object({
      title: z.string(),
      client: z.string(),
      discipline: z.enum(["упаковка", "айдентика", "цифровая витрина"]), // список уточняется
      category: z.string(),
      channels: z.array(z.enum(["маркетплейсы", "розница", "прямые продажи"])),
      year: z.number().int(),
      kind: z.enum(["realized", "concept"]),
      services: z.array(reference("services")),
      summary: z.string().max(220),
      cover: z.object({ src: image(), alt: z.string().min(10), focus: z.string().optional() }),
      order: z.number().default(100),
      draft: z.boolean().default(false),
      sections: z.object({
        context: section, task: section, category: section, principle: section,
        design: section, application: section,
        result: section.extend({
          metrics: z.array(z.object({ value: z.string(), label: z.string(), source: z.string() })).default([]),
        }),
      }),
    });
  },
});

const services = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/services" }),
  schema: z.object({
    title: z.string(), order: z.number(), priceFrom: z.number(), priceTo: z.number().optional(),
    short: z.string(), audience: z.string(),
    includes: z.array(z.string()), excludes: z.array(z.string()), stages: z.array(z.number()),
    draft: z.boolean().default(false),
  }),
});

const faq = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/faq" }),
  schema: z.object({ question: z.string(), order: z.number(), services: z.array(reference("services")).default([]) }),
});

// Схема готова, раздел выключен в v1: страниц /articles нет, коллекция не запрашивается
const articles = defineCollection({
  loader: glob({ pattern: "*/index.md", base: "./src/content/articles" }),
  schema: ({ image }) => z.object({
    title: z.string(), description: z.string().max(160), date: z.coerce.date(),
    cover: z.object({ src: image(), alt: z.string() }).optional(), draft: z.boolean().default(true),
  }),
});

export const collections = { cases, services, faq, articles };
```

```ts
// src/lib/content.ts — единственный способ получить кейсы; черновики не попадают ни в страницы, ни в карту сайта
import { getCollection } from "astro:content";
export const getPublishedCases = async () =>
  (await getCollection("cases", ({ data }) => !data.draft)).sort((a, b) => a.data.order - b.data.order);
```

Новый кейс — папка `src/content/cases/<адрес>/` с `index.md` и изображениями. Схема не пропустит кейс без раздела или без описания изображения: сборка упадёт с понятной ошибкой.


### 6.15 Страница `/design` — живой стайлгайд

`noindex, nofollow`, не в карте сайта. Разделы: цвета обоих режимов с контрастом каждой пары, шкала шрифтов с реальным русским текстом и самым длинным словом заголовка, отступы и сетка, пропорции, все компоненты во всех состояниях (кнопки: sm/md/lg × default/hover/focus/active/disabled/loading; поля: default/focus/error/disabled; предупреждения), образцы движения с кнопкой «Повторить». Главный инструмент ревью в Cline: «открой `/design` после изменения токена».

---

## 7. Значки, иллюстрации, логотип

Система типографическая: где можно сказать словом («Меню», «Закрыть»), говорим словом.

| Правило | Значение |
|---|---|
| Набор | Свой, инлайн-SVG: поиск, меню (две линии), крестик, шеврон, пауза, запуск, плюс, галочка, знак ошибки, Телеграм, почта, скачать, внешняя ссылка |
| Сетка | 24×24, рабочее поле 20×20 |
| Линия | 1.5px, прямые концы и углы (`stroke-linecap: square; stroke-linejoin: miter`) |
| Цвет | только `currentColor` |
| Размер | `size-4`, `size-5`, `size-6`; `size-[1em]` запрещён |
| Подключение | компонент `Icon.astro`; декоративные `aria-hidden="true"`, значащие с `<title>` |

**Иллюстраций нет.** Вместо них схемы, набранные тем же шрифтом: схема проверки упаковки («3 секунды», «3 метра», «миниатюра 1:6», «чёрно-белый вид»), карта категории, схема линейки. Запрещены стоковые иллюстрации, трёхмерные персонажи, градиенты (кроме `preloader-glow` и `mesh-filter`), изображения нейросетей без метки «Визуализация».

**Логотип.** До утверждения знака — словесный знак «Маргарита Барило», `type-wordmark`. Компонент `Wordmark.astro` заменяется SVG без правки шапки.

---

## 8. Движение

Принцип: движение объясняет, а не развлекает. Изображения появляются сразу, без затухания при загрузке и без шторок; плавно меняются только слайды героя и переход обложки в кейс.

### 8.1 Кто за что отвечает

| Слой | Что делает |
|---|---|
| **CSS** | Наведение, нажатие, фокус (120–200 мс); оверлеи (320 мс); слайды героя и лента превью; каскад `data-intro` после заставки; `data-reveal` только у `Statement` и этапов метода |
| **Небольшой скрипт** | Смена слайдов, заставка, оверлеи, фильтр. Всё в одном модуле без библиотек |
| **View Transitions** | Переход между страницами — перекрёстное затухание 320 мс; обложка кейса перетекает в герой кейса (`view-transition-name: cover`, 700 мс); смена фильтра списка |
| **GSAP + ScrollTrigger** | Одна сцена: линия по этапам метода на `lg+`. Динамический импорт только на странице с `data-scene` |

### 8.2 Тайминги

| Взаимодействие | Длительность | Кривая |
|---|---|---|
| Наведение, нажатие, фокус | 120–200 мс | `standard` |
| Оверлеи меню и поиска, панель фильтра, смена названия на герое | 320 мс | `in-out` |
| Появление текста и элементов героя | 560 мс, каскад 40–60 мс | `editorial-out` |
| Слайд героя: затухание / наезд фона | 900 мс / 7 с | `in-out` / linear |
| Автосмена слайдов | 5.2 с | — |
| Заставка | 2.5 с, выход 0.7 с | `in-out` |
| Обложка → герой кейса | 700 мс | `editorial-out` |

### 8.3 Упрощённое движение

| Условие | Поведение |
|---|---|
| `prefers-reduced-motion: reduce` | Нет заставки, автосмены, каскадов, переходов страниц; наведение — мгновенная смена цвета; смена слайдов только вручную |
| Слабое устройство (≤ 4 ядер или ≤ 4 ГБ) или экономия трафика | `data-motion="lite"`: текст виден сразу, GSAP не загружается |
| Ширина меньше `lg` | Сцен с закреплением нет |

### 8.4 Скрипты и жизненный цикл

Реализация лежит в `src/scripts/`: `index.ts` (точка входа), `motion.ts` (уровни движения, чтение токенов), `preloader.ts`, `overlays.ts`, `header.ts`, `hero-slider.ts`, `filter.ts`, `search.ts`, `disclosure.ts`, `clock.ts`. Паспорт каждой анимации — в `ANIMATIONS.md`.

- Всё создаётся в `astro:page-load` и уничтожается в `astro:before-swap`; каждый `init*()` возвращает функцию очистки.
- `ClientRouter` заменяет атрибуты `<html>`: `data-motion` и `data-skip-preloader` восстанавливаются на `astro:after-swap`.
- Инлайн-скрипт в `<head>` (`BaseLayout.astro`) ставит `data-motion` и `data-skip-preloader` до первой отрисовки, иначе заставка и каскад мигнут.
- Длительности из токенов читаются только через `tokenMs()`: браузер возвращает `5200ms` как `5.2s`.
- `data-intro` и `data-reveal` не ставятся на изображения, `h1` героя и LCP-элемент.
- GSAP с плагинами бесплатен для коммерческого использования; импортируется динамически только на странице с `data-scene` (сцена этапов метода, в этот пакет не входит).

---

## 9. Доступность и производительность

### 9.1 Доступность (цель — WCAG 2.2 AA, 0 ошибок axe)

- **Контраст** — §2.2. Белый текст на синей заливке не используется; текст на фото — только с `scrim-hero` и проверкой на самом светлом кадре (§2.3); подсказки в полях `fg-muted`, не бледнее.
- **Фокус** — кольцо 2px `focus-ring`, смещение 3px, у всех интерактивных элементов; `outline: none` только для мышиного клика. В полях фокус — линия 2px.
- **Карусель** — кнопка паузы, остановка после ручного действия, при `prefers-reduced-motion`, в фоновой вкладке (WCAG 2.2.2). Слайды не объявляются экранным дикторам при каждой смене.
- **Клавиатура** — «Перейти к содержанию» первой ссылкой; порядок табуляции совпадает с визуальным; оверлеи закрываются по Esc, закрытые — `inert`; стрелки переключают направление героя; GSAP-сцены не перехватывают прокрутку.
- **Разметка** — один `h1`, заголовки без пропусков уровней; ориентиры `header`, `nav aria-label="Основное меню"`, `main`, `footer`; секции с `aria-labelledby`; карточки — `article` в списке; таблицы этапов — настоящие `<table>` с `<th scope>`.
- **Изображения** — `alt` обязателен в схеме Zod (минимум 10 символов), описывает содержимое и роль в кейсе; декоративные элементы — CSS.
- **Формы** — подпись у каждого поля, ошибки через `aria-describedby`, статусы через `role="status"` / `role="alert"`, смысл не передаётся только цветом.
- **Размеры** — зоны нажатия не меньше 44×44px (`tap-target`); текст не мельче 12px (`caption`), основной 16px; размеры в rem; страница читается при 200% и ширине 320px без горизонтальной прокрутки.
- **Мобильные** — меню и поиск открываются на весь экран, пункты высотой 44px; поле ввода 16px.
- **Язык** — `lang="ru"`.
- **Проверка** — `@axe-core/playwright` в GitHub Actions на всех типах страниц, включая `/design`.

### 9.2 Бюджеты Lighthouse

| Метрика | Цель | Чем обеспечено |
|---|---|---|
| LCP | ≤ 2.5 с | Первое фото героя с `priority`; AVIF/WebP с `srcset`; шрифты ≈ 76 КБ с предзагрузкой; заголовок героя не скрыт анимацией |
| CLS | ≤ 0.1 | У каждого изображения `aspect-*`; метрические фолбэки шрифтов от Fonts API; фиксированная шапка; баннер cookie поверх потока |
| INP | ≤ 200 мс | Нет фреймворка на клиенте; пассивные обработчики; аналитика после согласия |
| Performance | 90+ | Статичный HTML; один CSS-файл; JS — только модуль героя и `motion.ts` |
| Accessibility | 95+ | §9.1 |
| SEO | 95+ | Канонические адреса, `sitemap` без черновиков, `robots.txt`, OG-изображения, `noindex` на `/design`; Schema.org: `Person`, `WebSite`, `Service`, `CreativeWork`, `BreadcrumbList`, `FAQPage` |

**Изображения кейсов:** `<Picture formats={["avif", "webp"]} quality={80} widths={[480, 768, 1200, 1600, 2400]} sizes="…" />`. Для упаковок с тонкой типографикой допустимо `quality={90}`. Ниже первого экрана — `loading="lazy"`; подложка `surface-sunken` держит место.

**Герой:** грузится только первый слайд; остальные 17 кадров — после `load` (`<link rel="prefetch">` или ленивое добавление).

**GEO:** смысловая разметка, один абзац — одна мысль, факты (цены «от», сроки, что входит и не входит) в тексте и таблицах, не в картинках; `llms.txt` с описанием услуг.

**Бюджеты в CI:** `@lhci/cli` с порогами из таблицы на главной, кейсе, услуге и контактах.

---

## 10. Работа в Cline (VS Code)

Правила для агента — `.clinerules/design-system.md`: Cline подхватывает папку сам. Порядок после копирования пакета:

1. `npm i astro tailwindcss @tailwindcss/vite`, затем `npm i -D @axe-core/playwright @lhci/cli`.
2. Подключить шрифты по §5.3 и `global.css` в `BaseLayout.astro`: `import "../styles/global.css"`.
3. Если своих страниц ещё нет, скопировать `examples/pages` в `src/pages`: получится рабочая главная, список работ, кейс и `/design`. Блок `fonts` — из `astro.fonts.example.mjs`.
4. В режиме Plan прочитать `ANIMATIONS.md`, затем в Act собирать компоненты из §6 по одному, проверяя каждый на `/design`.
5. Перед завершением любой задачи: `npm run build`, проверка из §3 и (для движения) `python3 tests/behavior.e2e.py`.

---

## 11. Реализация: где что лежит

| Компонент | Файл | Скрипт | Паспорта |
|---|---|---|---|
| Заставка | `layout/Preloader.astro` | `preloader.ts` | A01, A02 |
| Шапка | `layout/SiteHeader.astro` | `header.ts`, `overlays.ts` | A10 |
| Меню и поиск | `layout/MenuOverlay.astro`, `layout/SearchOverlay.astro` | `overlays.ts`, `search.ts` | A08, A09 |
| Первый экран | `blocks/HeroSlider.astro` | `hero-slider.ts` | A03–A07 |
| Список работ, фильтр | `blocks/WorkGrid.astro`, `WorkCard.astro`, `FilterPanel.astro` | `filter.ts` | A11–A13 |
| Герой и разделы кейса | `case/CaseHero.astro`, `CaseSection.astro`, `Figure.astro`, `NextCase.astro` | `header.ts` | A03, A13 |
| «Читать дальше», участники, отзыв | `case/Disclosure.astro`, `Credits.astro`, `Testimonial.astro` | `disclosure.ts` | A15 |
| Подвал и часы | `layout/SiteFooter.astro` | `clock.ts` | A17 |
| Кнопка, метка, плашка, предупреждение, поле, значок, изображение | `ui/Button`, `Badge`, `Chip`, `Alert`, `Field`, `Icon`, `Media` | — | A16 |
| Общий макет | `layouts/BaseLayout.astro` | `index.ts` | A14 |

Соглашения:

1. **Имена утилит пишутся целиком.** Tailwind находит классы по готовым строкам; `btn-${variant}` он не увидит. Для каждой новой утилиты из раздела 9 `global.css` добавляйте её имя в блок `@source inline(...)` в начале файла.
2. **Стили на значках через `:global()`.** Классы, переданные компоненту `Icon`, не получают областных стилей Astro.
3. **Значения только из токенов.** В `<style>` компонентов `var(--…)`, не числа и не hex.
4. **Заглушки.** `Media` без `image` показывает серую заглушку из нейтральных токенов: настоящие фото подставляются через `image`.
5. **Страницы-примеры** (`examples/pages`) используют `data/sample.ts`; настоящие кейсы приходят из коллекции (§6.14).
