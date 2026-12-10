# 2026-12-10 — утверждение направлений и первого экрана главной

- Пользователь подтвердил, что локальные `npm.cmd run check`, `node tools/ds-lint.mjs` и `npm.cmd run build` после добавления `/design` прошли без ошибок.
- Уточнён состав услуг сайта: рекламный дизайн и айдентика. Упаковка исключена из предложения и контента сайта.
- Утверждён текст первого экрана главной: заголовок «От идеи до готового макета.»; подзаголовок «Дизайн для брендов и рекламы.»
- Сами страницы и первый экран пока не реализованы; это зафиксировано как содержание для следующего этапа.

---

# Изменения сайта: служебная страница дизайн-системы

Добавлена рабочая страница `/design` для визуального контроля компонентов и типографики.

## Изменённые файлы

- `src/pages/design.astro` — перенесён и адаптирован пример из `examples/pages/design.astro`; добавлен явный нейтральный description, сохранён `noindex, nofollow` через `BaseLayout`. Демонстрационные тексты заменены на нейтральные формулировки, не утверждающие наличие реальных клиентов или отзывов.
- `PROJECT_STATE.md` — зафиксированы новый маршрут, подтверждение шрифтов и следующие действия.

## Состав страницы

- типографическая шкала;
- варианты и размеры кнопок, disabled/loading;
- поля и демонстрационные состояния;
- предупреждения, бейджи, чипы и иконки;
- пример появления блока при прокрутке;
- блоки проекта: кредиты, disclosure, отзыв-пример и figure.

## Проверки

- Пользователь ранее подтвердил локальную успешную проверку `npm.cmd run check`, `node tools/ds-lint.mjs`, `npm.cmd run build` после обновления шрифтов.
- После добавления `src/pages/design.astro` эти команды ещё нужно выполнить локально.
- Визуальная проверка `/design` и фактическая проверка meta robots в браузере ожидаются.
- Не заявляется, что новая страница уже проверена в браузере или опубликована.

---

# Изменения: дизайн-система v2.2.2 → v2.2.3

Градиент фильтра переведён на оттенки акцента `#3a84f1`, у панели фильтра появилось затухание пунктов у края списка. Остальное не менялось.

## Что изменено

| Где | Было | Стало |
|---|---|---|
| Цвета градиента | розовый, серо-зелёный, голубой, тёплый серый (`primitive.color.decor.mesh-1…5`, не входили в палитру) | оттенки акцента из существующей шкалы: `semantic.gradient.filter-base` (accent-50), `filter-1` (300), `filter-2` (500), `filter-3` (200), `filter-4` (400). Новых hex нет |
| `tokens.json` | группа `primitive.color.decor` | удалена; добавлена `semantic.gradient` |
| `global.css` | `--palette-decor-mesh-1…5` | удалены; добавлены `--ds-gradient-filter-*` и `--color-gradient-filter-*` |
| Утилита `mesh-filter` | пятна с линейным спадом | четыре пятна с плавным спадом (три промежуточных стопа `color-mix`), как в референсе; вуаль и размытие прежние |
| `FilterPanel.astro` | весь список вместе с кнопкой закрытия прокручивался внутри панели | прокручивается только обёртка `.filter__scroll`: пункты гаснут у верхнего и нижнего края (маска 1.5rem), полоса прокрутки тонкая; кнопка «Фильтр ⌃» неподвижна под списком |
| `DESIGN-SYSTEM.md` | §2.3: цвета «из артефакта» | §2.3: таблица градиента и его устройство; §6.7: затухание и неподвижная кнопка |

Атрибуты `data-filter*` и `scripts/filter.ts` не менялись, высота панели та же.

## Проверено

- Контраст чёрного текста на отрисованной панели (замер по снимку при скрытом тексте): не ниже 9.9:1; на самом насыщенном стопе (accent-500) 5.75:1.
- Низкий экран (411×520): список прокручивается, пункты гаснут у края, кнопка «Фильтр» остаётся на месте.
- Сборка без предупреждений, `astro check` 0/0/0, `node tools/ds-lint.mjs`, тест поведения (59 проверок).

## Как перенести из v2.2.2

Заменить файлы из архива: `tokens.json`, `src/styles/global.css`, `src/components/blocks/FilterPanel.astro`, `DESIGN-SYSTEM.md`, `ANIMATIONS.md`, `.clinerules/design-system.md`, `CHANGELOG.md`. Если в своём коде есть `palette-decor-mesh-*` или `decor.mesh-*`, заменить на `--ds-gradient-filter-*`.

---

# Изменения: дизайн-система v2.2.1 → v2.2.2

Добавлены правила и инструменты для Claude Code (расширение VS Code) так, чтобы он работал рядом с Cline без конфликтов. Дизайн, токены и компоненты не менялись.

## Как устроено

| Файл | Кто читает | Роль |
|---|---|---|
| `.clinerules/design-system.md` | Cline сам; Claude Code через импорт из `CLAUDE.md` | Общие правила — единственный источник |
| `.clinerules/cline.md` | Только Cline | Plan и Act, ручной запуск `ds-lint`, что не трогать |
| `CLAUDE.md` | Только Claude Code | Импорт общих правил + режим плана, хук, команды, разрешения, git |
| `.claude/settings.json` | Только Claude Code | Разрешения и хук `PostToolUse` → `tools/ds-lint.mjs --hook` |
| `.claude/skills/ds-check`, `ds-component`, `ds-token` | Оба агента (Cline тоже читает `.claude/skills/`) | Общие процедуры: проверка перед сдачей, новый компонент, изменение токена |
| `tools/ds-lint.mjs` | Оба агента | Проверка правил; работает в Windows, macOS и Linux |

Проверено: Claude Code 2.1.337 загружает `CLAUDE.md` и импортированный `.clinerules/design-system.md` (≈ 3,9 тыс. токенов вместе) и находит три навыка; `.clinerules/cline.md` в Claude Code не попадает. `claude doctor` не находит ошибок в `.claude/settings.json` (на заведомо неверных правилах — находит). Команда хука, выполненная как есть, возвращает код 2 и список нарушений для файла с ошибкой и 0 для чистого.

## Что добавлено

- `CLAUDE.md` — правила только для Claude Code и импорт общих правил.
- `.claude/settings.json`:
  - без вопроса — сборка, `astro check`, `ds-lint`, предпросмотр, тест поведения, `git status/diff/log`;
  - с вопросом — правка `tokens.json`, `global.css`, `.clinerules/`, `CLAUDE.md`, `.claude/settings.json`, `.claude/skills/`, `tools/ds-lint.mjs`, установка пакетов, `git commit`, `git push`;
  - запрещено — чтение `.env`, `git push --force`, `rm -rf`, правка `dist/` и `node_modules/`;
  - хук после каждой правки файла в `src/components`, `src/layouts`, `src/pages` проверяет файл; после правки `tokens.json` или `global.css` сверяет их между собой.
- `.claude/skills/ds-check`, `ds-component`, `ds-token` — процедуры для обоих агентов.
- `.clinerules/cline.md` — правила только для Cline.
- `tools/ds-lint.mjs` — проверка правил без зависимостей. Делает то же, что три команды `grep` из `DESIGN-SYSTEM.md` §3 (они не работают в Windows без Git Bash), плюс: имена утилит, собранные из частей (`btn-${...}`), и совпадение длительностей и цветов палитры в `tokens.json` и `global.css`. Строки-комментарии пропускает.

## Что изменено

| Где | Что |
|---|---|
| `.clinerules/design-system.md` | Шапка «общие правила для всех агентов»; раздел «Два агента в одном репозитории»; в «Перед завершением» — `node tools/ds-lint.mjs` вместо трёх `grep` |
| `DESIGN-SYSTEM.md` §3 | Основная проверка — `node tools/ds-lint.mjs`, команды `grep` оставлены для bash |
| `DESIGN-SYSTEM.md` §10 | «Работа с ИИ-агентами: Cline и Claude Code»: кто какой файл читает, чего не делать, порядок подключения |
| `ANIMATIONS.md` §6 | `ds-lint` в списке проверок |
| `examples/pages/design.astro` | Список стилей текста — полными именами (`type-display-hero`…): прежняя запись `` `type-${t}` `` нарушала правило «имена утилит целиком»; работала только благодаря `@source inline`. Нашла новая проверка |

## Чего не делать (иначе правила задвоятся или разойдутся)

- Не создавать `AGENTS.md`: Cline читает его вместе с `.clinerules`, а Claude Code при наличии `CLAUDE.md` его не читает.
- Не копировать общие правила в `CLAUDE.md` или `.clinerules/cline.md`.
- Не запускать в Claude Code `/init` и `claude import`: они переносят правила из `.clinerules` в настройки Claude Code.
- Не делать копии навыков в `.cline/skills/` или `.clinerules/skills/`.

## Как перенести из v2.2.1

1. Если в репозитории уже есть `CLAUDE.md`, `AGENTS.md` или `.claude/settings.json`, сохраните их копии до распаковки.
2. Распаковать архив в корень `barilo-site` с заменой файлов.
3. Если в старом `CLAUDE.md` были свои правила: то, что касается только Claude Code, перенести в раздел «Только для Claude Code» нового `CLAUDE.md`; общее — в `.clinerules/design-system.md`. `AGENTS.md` удалить, перенеся нужное туда же. Свои разрешения из старого `.claude/settings.json` — в `.claude/settings.local.json`.
4. В `.gitignore` добавить:
   ```
   .claude/settings.local.json
   CLAUDE.local.md
   ```
5. Открыть проект в Claude Code и принять запрос о доверии к папке: без этого разрешения и хук не применяются. Проверить: `/context` (Memory files: `CLAUDE.md` и `.clinerules/design-system.md`; Skills: три навыка), `/hooks` (хук `PostToolUse`).
6. Если хук пишет «Cannot find module» (бывает в PowerShell без Git Bash), заменить в `.claude/settings.json` команду хука на `node tools/ds-lint.mjs --hook`.
7. `node tools/ds-lint.mjs` → «Нарушений нет»; `npm run build`.

---

# Изменения: дизайн-система v2.2 → v2.2.1

Исправления по итогам аудита пакета v2.2. Палитра, шкала и внешний вид компонентов не менялись.

## Исправлено в работе сайта

| Что было | Что стало |
|---|---|
| Свайп на телефоне не переключал направление: браузер отменял жест (`pointercancel`) | На герое `touch-action: pan-y` |
| Блок с `data-reveal` оставался невидимым навсегда: CSS прятал, скрипта не было | Новый модуль `src/scripts/reveal.ts`; скрытие включается атрибутом `data-reveal-on`, который ставит сам модуль — без скрипта текст виден |
| Шапка главной оставалась прозрачной (белое на белом) ниже героя | Герой главной отмечен `data-header-sentinel`; режим `photo` работает как `case`; без героя шапка белая |
| Если модуль скриптов не загрузился, заставка закрывала страницу навсегда, а первый экран оставался невидимым | Страховка в инлайн-скрипте `BaseLayout`: через 4,5 с снимает заставку и ставит `data-ready` |
| В полном режиме движения кнопка героя съезжала вправо и перекрывала паузу, а название не затухало при смене направления: анимация появления (`both`) перебивала центрирование и переход `data-swap`. Тест v2.2 этого не видел, потому что шёл в режиме `lite` | `data-intro` перенесён на внутренние обёртки, заполнение анимации — `backwards`, центрирование без `transform`; тест включает полный режим и проверяет положение и затухание |
| Шапка не была закреплена при переходах (`transition:persist` пропал при сборке v2.2, хотя документы его описывали) | `<SiteHeader transition:persist />` в `BaseLayout` |

## Исправлено в доступности (axe-core: 0 нарушений на главной, списке работ, кейсе и `/design`)

| Что было | Что стало |
|---|---|
| 6 серьёзных нарушений «role=img без имени»: заглушки в превью героя | `Media` с пустым `alt` скрывает заглушку (`aria-hidden`); имя даёт кнопка превью |
| После смены слайда активный кадр был скрыт от экранного диктора, неактивный открыт | `hero-slider.ts` переставляет `aria-hidden` при каждой смене |

## Шрифты

| Было | Стало |
|---|---|
| Golos Text через Fontsource: если сервис недоступен при сборке, сайт молча собирается с Arial (так и произошло при проверке) | Golos Text Regular и Medium лежат в `src/assets/fonts/` (по 15 КБ: кириллица, латиница, «» — № ₽ €), лицензия OFL — рядом |
| Знак ₽ не входил в подмножества `cyrillic` и `latin` Fontsource и рисовался запасным шрифтом | ₽ есть в файлах Golos |
| `astro.fonts.example.mjs` с `site: "https://<домен>"` ронял сборку («Invalid URL») | `site` убран из примера; в документе — `https://example.com` с пометкой заменить |
| Предзагрузка Golos в макете не совпадала с документом | Предзагружаются Medeo Serif и Golos Regular (≈ 69 КБ вместо ≈ 76 КБ) |

## Токены и CSS

| Было | Стало |
|---|---|
| Длительности числом в компонентах: 700, 900, 200, 600, 1900 мс в `Preloader`, 700 мс в `BaseLayout`, 40 и 120 мс в `MenuOverlay`, 60 и 100 мс в `global.css` | Токены `duration.handoff` 700, `duration.glow` 1900, `duration.stagger-step` 60, `duration.stagger-step-overlay` 40, `duration.intro-delay` 100, `duration.overlay-delay` 120; остальное — существующие `scene`, `short` |
| Правило `::view-transition-group(cover)` в `global.css` ни на что не действовало (настоящие имена — `cover-<slug>`) | Правила переходов собраны в конце `global.css`: `group(*)` — `--duration-handoff`, `root` — `--duration-base` |
| В `Badge` точка 6px | 0.375rem |
| Составные типографские токены без `letterSpacing` без объяснения | В `semantic.type.$description` описано ограничение DTCG (em не поддерживается) и где лежит трекинг |

## Данные

| Было | Стало |
|---|---|
| В схеме кейсов поле `discipline` с русскими значениями, в компонентах и адресах — `direction` со слагами | Везде `direction`; слаги — только в `src/data/directions.ts`, схема берёт их оттуда; в схему изображения добавлена пропорция `work` |
| Макет брал меню и поиск прямо из заглушек `data/sample.ts` | `src/lib/site-data.ts`: `getDirections()`, `getWorks()`. Переключение на коллекцию кейсов — одна правка (образец в комментарии) |
| Телеграм и почта — пустые ссылки в двух компонентах | `src/data/contacts.ts`, помечены как заглушки |

## Правила и документы

| Было | Стало |
|---|---|
| `.clinerules` запрещал любые px и rem, а сами компоненты содержали rem (20 файлов), px и мс | Правило уточнено: токены — для цветов, шрифтов, ритма, движения, слоёв; `rem` — для геометрии компонента; px и мс запрещены. В CI три проверки вместо одной |
| Правило «`h1` героя без `data-intro`» противоречило коду кейса | Правило изменено: `data-intro` разрешён для текста, кнопок и ленты превью первого экрана (в том числе `h1` кейса) с задержкой до 340 мс; главное фото героя не анимируется |
| Дерево компонентов в §6 перечисляло несуществующие файлы и не перечисляло настоящие | Два списка: «уже есть» и «ещё не сделаны» |
| `Testimonial` числился «не включённым» при наличии компонента | Убран из списка исключений |
| `btn-md`, `CarouselControl`, `view-transition-name: cover`, `src/scripts/tokens.ts`, «JS — только модуль героя» | Исправлено на реальные имена и файлы |
| Название репозитория `barilo_site` | `barilo-site` |
| Ошибка №6 в `ANIMATIONS.md` объяснялась предположением | Проверено: сборка выбрасывает `translate`, если в правиле есть `transform` |

## Тест

`tests/behavior.e2e.py` переписан: 59 проверок с ожидаемыми значениями, код выхода 1 при провале. Добавлены положение названия и кнопки героя, затухание при смене направления, свайп пальцем, `aria-hidden` слайдов, шапка главной при прокрутке, `data-reveal`, страховка при заблокированных скриптах, axe-core на четырёх страницах (если установлен `axe-core`). Полный режим движения включается принудительно.

## Новые и изменённые файлы

Добавлены: `src/scripts/reveal.ts`, `src/lib/site-data.ts`, `src/data/directions.ts`, `src/data/types.ts`, `src/data/contacts.ts`, `src/assets/fonts/GolosText-Regular.woff2`, `GolosText-Medium.woff2`, `GolosText-LICENSE.txt`.
Изменены: `tokens.json`, `global.css` (в том числе заполнение анимации `backwards`), `BaseLayout.astro`, `HeroSlider.astro` (обёртки для появления), `Preloader.astro`, `Media.astro`, `Badge.astro`, `Icon.astro` (комментарий), `MenuOverlay.astro`, `SiteFooter.astro`, `WorkGrid.astro`, компоненты с импортом типов, `header.ts`, `hero-slider.ts`, `preloader.ts`, `overlays.ts`, `disclosure.ts`, `index.ts`, `data/sample.ts`, страницы-примеры, `astro.fonts.example.mjs`, тест, все документы.

## Как перенести из v2.2

1. Распаковать архив в корень `barilo-site` с заменой файлов.
2. В `astro.config.mjs` заменить блок `fonts` на блок из `astro.fonts.example.mjs` (оба шрифта локальные). `site` оставить свой.
3. Если `BaseLayout.astro` у вас свой: перенести из нового — импорт `getDirections`/`getWorks` из `../lib/site-data`, `preload={[{ weight: "400" }]}` у Golos, страховку в инлайн-скрипте, `<SiteHeader transition:persist />`; удалить из его `<style>` правила `::view-transition-group` (теперь в `global.css`).
4. Если в своих файлах есть `discipline` — заменить на `direction` со слагами из `src/data/directions.ts`.
5. `npm run build`, три проверки из `DESIGN-SYSTEM.md` §3, `python3 tests/behavior.e2e.py`.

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

1. Распаковать пакет в корень репозитория `barilo-site` с заменой файлов. Если у вас уже есть `src/layouts/BaseLayout.astro`, не заменяйте его, а перенесите оттуда в свой макет: `<body data-header-mode>`, инлайн-скрипт в `<head>`, `<ClientRouter />`, компоненты `Font`, `<script>import "../scripts/index.ts"</script>`, `data-inert-on-overlay` на `main` и подвале.
2. Блок `fonts` в `astro.config.mjs` взять из `astro.fonts.example.mjs`.
3. `npm i` (новых зависимостей нет); `npm run build`.
4. Чтобы получить рабочий эталон, скопировать `examples/pages` в `src/pages` и открыть `/`, `/work/`, `/work/proekt-1/`, `/design/`.
5. Проверка: `npm run preview`, затем `python3 tests/behavior.e2e.py` (нужны `pip install playwright` и `playwright install chromium`).

## Что не сделано

Этапы метода со сценой GSAP, форма обращения целиком (есть поля и предупреждения), баннер cookie, страницы услуг и «Обо мне». Правила для них — в `DESIGN-SYSTEM.md` §6. Отзыв (`Testimonial`) и участники (`Credits`) готовы; в примере кейса `Credits` стоит с заглушками, `Testimonial` подключается только с настоящим отзывом.

---

# Изменения: дизайн-система v2.0 → v2.1 (предыдущая версия пакета)

Что менялось по запросу: шрифты, трекинг заголовков, документирование компонентов артефакта, исправления доступности, предупреждение (Alert). **Палитра не менялась**: белый, чёрный, акцент `#3a84f1`, серые v2.0.

## Как перенести в репозиторий `barilo-site`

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
| Компоненты: Preloader, HeroSlider (с кнопкой паузы внутри; в v2.1 ошибочно названа отдельным компонентом CarouselControl), Overlay (меню и поиск), WorkGrid / WorkCard, FilterPanel, Tabs, Chip, Badge, Alert, Field (Input, Textarea, Checkbox, Radio), Breadcrumbs | `DESIGN-SYSTEM.md` §6 |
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
| Автосмена слайдов без паузы | Кнопка паузы `[data-hero-pause]` внутри `HeroSlider`; автосмена останавливается после любого ручного действия, при reduced motion, в фоновой вкладке |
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


---

## История интеграции проекта site-mb-clients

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


---

## Интеграция v2.2.3 в проект site-mb-clients — 2026-12-10

- Импортирован полный пакет дизайн-системы v2.2.3 через GitHub Actions из `_import/barilo-site-design-system-v2.2.3.zip`.
- Обновлены `tokens.json`, `DESIGN-SYSTEM.md`, `ANIMATIONS.md`, `src/styles/global.css`, компоненты, скрипты и правила агентов.
- Добавлены локальные Golos Text Regular/Medium WOFF2 и лицензия OFL; конфигурация Astro Fonts API использует локальные файлы.
- Добавлены `src/data/directions.ts`, `contacts.ts`, `types.ts`, `src/lib/site-data.ts`, `src/scripts/reveal.ts`, `tools/ds-lint.mjs`, инструкции и навыки Claude Code.
- Сохранены конфигурация Astro 7.4.14, Tailwind CSS 4.3.5, TypeScript strict, Node.js 22.23.4, исключение `examples` из `tsconfig.json`, временная главная страница и предыдущая история проекта.
- Одноразовый workflow импорта удалён после успешного переноса.
- Импорт не подтверждает успешность локальных `astro check`, `astro build`, `ds-lint` или браузерных тестов; их результаты ожидаются.


## 2026-12-10 — фиксация зависимостей и локальная техническая проверка

- Созданный после `npm.cmd install` файл `package-lock.json` добавлен в репозиторий коммитом `bf57859` (`Add package lock`).
- Наличие файла в `main` подтверждено чтением GitHub; пользователь сообщил об успешном выполнении `git push origin main` и чистом результате `git status --short`.
- Пользователь подтвердил успешное выполнение локальных команд: `npm.cmd install`, `npm.cmd run check`, `node tools/ds-lint.mjs`, `npm.cmd run build`.
- Браузерная проверка ещё не проводилась.
- Важно: `src/pages/index.astro` пока является заглушкой. Демонстрационные страницы и сценарии теста находятся в `examples/pages`; они не являются опубликованными Astro-маршрутами. `tests/behavior.e2e.py` рассчитан на эти примеры и не должен считаться проверкой текущей заглушки до переноса нужных страниц в `src/pages`.


## 2026-12-10 — подключение дизайн-системы к временной главной

- Исправлена причина отображения системного шрифта: прежняя `src/pages/index.astro` была самостоятельным HTML-документом, не подключала `BaseLayout.astro` и `src/styles/global.css`. Из-за этого не применялись CSS-токены и объявления локальных шрифтов Astro Fonts API.
- Главная теперь использует `BaseLayout`, который импортирует `global.css` и регистрирует `Font` для локальных Medeo Serif и Golos Text.
- Заголовок использует `type-display-l`, основной текст — `type-body-m`; отступы используют существующие CSS-токены. Содержание заглушки не менялось.
- Коммит исправления: `ddb617eb5ede73cbbc48d42269d55c19303f1e76`.
- Локальная сборка после этого точечного изменения ещё не запускалась; требуется `git pull`, затем `npm.cmd run check`, `node tools/ds-lint.mjs`, `npm.cmd run build` и визуальная проверка в браузере.
