## 2026-12-08 — исправление области TypeScript-проверки

- Исключена папка `examples/` из `tsconfig.json`: архивные страницы являются эталонными шаблонами для переноса в `src/pages/`, а их относительные импорты рассчитаны на рабочее расположение страниц.
- Удалён неиспользуемый импорт `noop` из `src/scripts/disclosure.ts`; экспорт утилиты в `src/scripts/motion.ts` не менялся.
- Типы параметров в архивном `examples/pages/work/[slug].astro` вручную не добавлялись: причина ошибок `any` должна исчезнуть вместе с исключением архивных примеров из проверки.
- Повторные `astro check` и `astro build` после патча ожидают локального запуска; результат не предполагается заранее.

## 2026-12-08 — переход на Astro 7.4.14

- Зафиксирована точная версия `astro: 7.4.14` — та же версия, на которой, согласно `ANIMATIONS.md`, проверялась реализация дизайн-системы v2.2.
- `@astrojs/check` обновлён с `^0.9.4` до `^0.9.12`.
- Добавлено требование `node >=22.23.4` в `package.json` и файл `.nvmrc` со значением `22.23.4`.
- `@tailwindcss/vite` и `tailwindcss` оставлены на `^4.3.5`: поддержка Vite 8 появилась в Tailwind CSS 4.2.2 и присутствует в 4.3.5.
- TypeScript оставлен на `^5.9.3`: `@astrojs/check@0.9.12` поддерживает TypeScript 5 и 6.
- Конфигурация Astro Fonts API и исходники компонентов не менялись.
- Lockfile пока не создан: для его корректной генерации требуется выполнить `npm install` на Node.js 22.23.4.
- Проверки `npm run check`, `npm run build` и браузерные тесты после обновления ещё не запускались.

# CHANGELOG

## 2026-12-08 — начальный каркас проекта

- Добавлены `package.json`, `astro.config.mjs`, `tsconfig.json` и `.gitignore`.
- Зафиксирован стек Astro + Tailwind CSS v4 + TypeScript strict.
- Добавлен `PROJECT_STATE.md` для сохранения состояния разработки.
- Полный пакет дизайн-системы v2.2 и бинарный шрифт пока не перенесены.
- Сборка и проверки не запускались.


---

# Изменения: дизайн-система v2.1 → v2.2

Добавлены компоненты и анимации в виде работающего кода и паспортов для Cline. Токены и палитра не менялись.

## Что добавлено

| Что | Где |
|---|---|
| Компоненты Astro: Preloader, SiteHeader, MenuOverlay, SearchOverlay, SiteFooter, HeroSlider, WorkCard, WorkGrid, FilterPanel, CaseHero, CaseSection, Figure, NextCase, Disclosure, Credits, Testimonial, Button, Badge, Chip, Alert, Field, Icon, Media | `src/components/**` |
| Скрипты движения и поведения: заставка, оверлеи, шапка, слайдер, фильтр, поиск, раскрытие, часы | `src/scripts/**` |
| Базовый макет с `ClientRouter`, шрифтами, инлайн-скриптом и точкой входа скриптов | `src/layouts/BaseLayout.astro` |
| Заглушки данных (направления, 6 работ) | `src/data/sample.ts` |
| Эталонные страницы: главная, список работ, кейс, `/design` со всеми компонентами и состояниями | `examples/pages/**` |
| Паспорта анимаций A01–A17, конечные автоматы, контракты `data-*`, список известных ошибок | `ANIMATIONS.md` |
| Сценарий проверки поведения в браузере | `tests/behavior.e2e.py` |
| Пример блока `fonts` для боевого `astro.config.mjs` | `astro.fonts.example.mjs` |

## Что изменено в `global.css`

| Было | Стало |
|---|---|
| `[data-intro]` анимировался сразу после загрузки | Только после `data-ready` на `<html>` (когда закончилась заставка); до этого `opacity: 0` |
| — | `@keyframes thumb-progress`, `glow-rise`; утилита `thumb-progress`; атрибут `data-fresh` для ленты превью |
| — | Блок `@source inline(...)`: словарь утилит системы всегда в сборке |
| Заголовки могли переноситься через дефис, если стоят в `<p>` | У всех серифных `type-*` `hyphens: manual` |

## Что изменено в документах

Исправлено чтение длительностей из токенов (`ms()` в §4: браузер возвращает `5200ms` как `5.2s`); задержка подписи заставки 0.6 с (было 0.4); автосмена героя возобновляется кнопкой «Запустить смену слайдов» (было «навсегда»); §8.4 заменён описанием реальных модулей; добавлен §11 «Реализация».

## Что нашла проверка в браузере (исправлено)

| Проблема | Решение |
|---|---|
| Слайдер переключался каждые 5 мс (`5.2s` читалось как 5.2 мс) | `tokenMs()` разбирает `ms` и `s` |
| Переход между страницами удалял весь документ (`[data-preloader]` совпадал с `<html>`) | Метка на `<html>` — `data-skip-preloader` |
| `data-header` стоял на `<body>` и на шапке; `data-overlay` на шапке и оверлее | `data-header-mode`, `data-overlay-open` |
| Значки без стилей, панель фильтра сдвигалась | `:global()` для классов на `Icon`; `transform` вместо `translate` |
| Кнопки без заливки (класс собирался из частей) | Карта классов в `Button.astro`, `@source inline` |

## Как перенести

1. Распаковать пакет в корень репозитория `barilo_site` с заменой файлов. Если у вас уже есть `src/layouts/BaseLayout.astro`, не заменяйте его, а перенесите оттуда в свой макет: `<body data-header-mode>`, инлайн-скрипт в `<head>`, `<ClientRouter />`, компоненты `Font`, `<script>import "../scripts/index.ts"</script>`, `data-inert-on-overlay` на `main` и подвале.
2. Блок `fonts` в `astro.config.mjs` взять из `astro.fonts.example.mjs`.
3. `npm i` (новых зависимостей нет); `npm run build`.
4. Чтобы получить рабочий эталон, скопировать `examples/pages` в `src/pages` и открыть `/`, `/work/`, `/work/proekt-1/`, `/design/`.
5. Проверка: `npm run preview`, затем `python3 tests/behavior.e2e.py` (нужны `pip install playwright` и `playwright install chromium`).

## Что не сделано

Этапы метода со сценой GSAP, форма обращения целиком (есть поля и предупреждения), баннер cookie, страницы услуг и «Обо мне». Правила для них — в `DESIGN-SYSTEM.md` §6. Отзыв (`Testimonial`) и участники (`Credits`) готовы, но подключаются в страницу кейса только с настоящими данными.

---

# Изменения: дизайн-система v2.0 → v2.1 (предыдущая версия пакета)

Что менялось по запросу: шрифты, трекинг заголовков, документирование компонентов артефакта, исправления доступности, предупреждение (Alert). **Палитра не менялась**: белый, чёрный, акцент `#3a84f1`, серые v2.0.

## Как перенести в репозиторий `barilo_site`

Содержимое пакета повторяет структуру репозитория. Распакуйте архив в корень репозитория с заменой файлов:

| Файл пакета | Действие |
|---|---|
| `tokens.json` | заменить |
| `DESIGN-SYSTEM.md` | заменить |
| `CHANGELOG.md` | добавить |
| `src/styles/global.css` | заменить |
| `src/assets/fonts/MedeoSerif-Regular.woff2`, `MedeoSerif-LICENSE.txt` | добавить |
| `.clinerules/design-system.md` | заменить |

Старые файлы шрифтов v2.0 (`NSD-*.woff2`, `Onest-*.woff2`, Inter) из `src/assets/fonts/` удалить. Затем:

1. Заменить блок `fonts` в `astro.config.mjs` на код из `DESIGN-SYSTEM.md` §5.3 и обновить `Head.astro`.
2. `npm i` (новых зависимостей нет).
3. Переименовать утилиты в уже написанных компонентах:

| Было | Стало |
|---|---|
| `type-body` | `type-body-m` |
| `type-label` | `type-overline` |
| `type-ui-label` | `type-button` (кнопки) или `type-navigation` (меню, вкладки) |
| `type-display-editorial`, `type-display-masthead`, `type-display-section` | `type-display-hero` / `type-display-xl` / `type-display-l` по §5.4 |
| `grid-strip` | `grid-thumbs` (лента на герое) |
| `btn-compact` | `btn-sm` |
| вариант кнопки `text` | `link` (в тексте) или `ghost` (рядом с кнопкой) |

4. `npm run build` и проверка из `DESIGN-SYSTEM.md` §3.

## Что изменено

| Область | Было (v2.0) | Стало (v2.1) |
|---|---|---|
| Шрифт заголовков | Inter Tight 500 | **Medeo Serif Regular** (400), один вес |
| Шрифт текста | Inter 400/500 | **Golos Text Regular** (400); 500 только у кнопок, навигации, overline, numeral (`font.weight.ui`) |
| Трекинг заголовков | −0.045 … −0.01em | **+0.025em** (25 в Adobe Illustrator = 25/1000 em) |
| Межстрочность заголовков | 0.92 … 1.3 | 1.0 … 1.3 (у display 1.0–1.05) |
| Шкала заголовков | display-hero 44→160, 6 ступеней | 44→112, значения из артефакта; `display-xl` 44→104; heading-1…3 28→48 / 22→32 / 18→22 |
| Кегли интерфейса | ui-label 14 | button 17, navigation 17, input 16 |
| Скругления | 0 везде | 4px плашки и метки, 6px кнопки и панель фильтра, 0 у фото |
| Слои | header 40, menu 50 | filter 45, menu 55, header 60, cookie 65, toast 70, preloader 100, skip 110 |
| Кнопки | primary, accent, secondary, text; default и compact | primary, accent, secondary, ghost, link, photo; sm 40 / md 48 / lg 56; состояния disabled и loading |
| Главная | Hero + CategoryStrip по дисциплинам | HeroSlider: слайды на весь экран, лента из 6 превью, заставка |
| Текст на фото | запрещён везде | разрешён только на героях, обязательно с `scrim-hero` |
| Сетка работ | 2 / 3 / 4 колонки | 2 колонки, от `lg` 3 |

## Что осталось без изменений

Палитра и семантика цветов (кроме добавленных), режимы `light` / `ink` и атрибут `data-section="ink"`, сетка 4 / 8 / 12, контейнеры, шаг 4px, ритм `gutter` / `margin` / `section`, линии, кривые и базовые длительности, пропорции, Astro-коллекции и схема Zod, `ServiceList`, `ServiceDetail`, `MethodStages`, `About`, FAQ, форма обращения, `CookieBanner`, правила русского набора, значки (линия 1.5px, прямые концы), бюджеты Lighthouse.

## Что добавлено

| Что | Где |
|---|---|
| Токены `overlay`: `scrim-base`, `scrim-edge`, `scrim-text`, `glass-dark`, `glass-veil` (чёрный/белый с прозрачностью) | `semantic.overlay`, `--ds-scrim-*`, `--ds-glass-*` |
| Токены `surface-disabled`, `fg-disabled` (из существующих серых) | `semantic.color` |
| Градиент панели фильтра `decor.mesh-1…5` (цвета из артефакта; только фон панели) | `primitive.color.decor` |
| Радиусы `sm` 4, `md` 6; размытие `glass` 12, `panel` 18; `tracking.caps` 0.04em; пропорция `work` 2:3; высота ленты `strip` | примитивы |
| Длительности `intro` 2500, `autoplay` 5200, `drift` 7000 | примитивы |
| Утилиты: `type-body-m`, `-overline`, `-button`, `-input`, `-navigation`, `-wordmark`; `btn-sm`, `-lg`, `-ghost`, `-photo`; `field*`, `check`, `alert`, `alert-error`, `chip`, `badge`, `tab`, `nav-link`, `overlay`, `rail`, `scrim-hero`, `glass-dark`, `mesh-filter`, `preloader-glow`, `slide`, `grid-thumbs`, `sheet`; вариант `selected:` | `global.css` |
| Компоненты: Preloader, HeroSlider, CarouselControl, Overlay (меню и поиск), WorkGrid / WorkCard, FilterPanel, Tabs, Chip, Badge, Alert, Field (Input, Textarea, Checkbox, Radio), Breadcrumbs | `DESIGN-SYSTEM.md` §6 |
| Правила сочетания шрифтов, трекинга, затемнения героя | §5.1, §5.2, §2.3 |
| `font-synthesis: none` на `html` | `global.css` |

## Что убрано

Inter Tight, Inter, Noto Serif Display, Onest; вес 500 у заголовков; `CategoryStrip` и `grid-strip`; `type-display-masthead` / `-editorial` / `-section`.

## Исправления доступности (применены в системе)

| Проблема в артефакте | Решение в системе |
|---|---|
| Заголовок и кнопка героя лежат в зоне без затемнения | `scrim-hero`: общее 30%, верх и низ 40%, за заголовком 25%. Белое фото: заголовок 3.64:1 |
| Белый текст на полупрозрачной белой кнопке | `btn-photo`: тёмное стекло 40% + размытие. Белое фото: 8.06:1 |
| Подсказка в поиске 1.53:1 | Цвет `fg-muted`, 5.33:1 |
| Подписи панели фильтра `#4d4d4d` на градиенте 3.57:1 | Чёрный цвет, 8.88:1 |
| Автосмена слайдов без паузы | `CarouselControl`: пауза; автосмена останавливается после любого ручного действия, при reduced motion, в фоновой вкладке |
| Кнопка «Вставить свои фото» | Инструмент проверки артефакта; в систему не переносится |

## Отличия артефакта от системы (в артефакте не правилось)

Артефакт остаётся прежним. Чтобы он совпал с системой, его значения приводятся к следующим токенам:

| В артефакте | В системе |
|---|---|
| Межбуквенное 0.01em / −0.01em, на заставке и в слове «Айдентика» 0.021em | `+0.025em` у всех серифных стилей |
| Пункты меню 26→44, поле поиска 24→40 | `type-heading-1` 28→48 |
| Заголовок кейса 40→112, заставка 44→112, название на герое 44→104 | `display-hero` 44→112 (кейс и заставка), `display-xl` 44→104 |
| Кнопки Jost 400, высота 44 и 48 | Golos Text 500, `md` 48px |
| Линии `#d9d9d9`, плашки `#f3f3f3` | `#e0e0e0` (`rule-hairline`) и `#f2f2f2` (`surface-sunken`) |
| Неактивные превью затемнены на 18% | `scrim-text`, 25% |
| Слой шапки 60, меню 55, фильтра 45, заставки 100 | совпадают |
| Шрифт Golos Text 300 в нескольких правилах | веса 300 нет, используется 400 |

## Требует решения

Вес 500 у кнопок и навигации принят по ответу «оставь». Если кнопки и меню нужно набирать строго Regular, поставьте `400` в `primitive.font.weight.ui` и в `--font-weight-ui` (`global.css`).
