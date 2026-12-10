"""Проверка поведения сайта в браузере (страницы-примеры из examples/pages).

Что проверяется: заставка и страховка заставки, слайдер (автосмена, пауза, превью, стрелки, свайп пальцем),
доступность слайдов, меню, поиск, переход без перезагрузки, фильтр, шапка на главной и в кейсе,
раскрытие текста, часы, появление при прокрутке (data-reveal), режим уменьшенного движения,
ошибки консоли и (если установлен axe-core) автоматическая проверка доступности.

Запуск:
    npm run build && npm run preview          # сайт на http://127.0.0.1:4321
    python3 tests/behavior.e2e.py             # в другом терминале
Нужно: pip install playwright && playwright install chromium.
Проверка доступности включается сама, если есть node_modules/axe-core (npm i -D axe-core).
Адрес можно задать переменной SITE_URL. Скриншоты — в test-results/. Код выхода 1 — есть провалы.

Сценарий рассчитан на страницы из examples/pages (главная, /work/, /work/proekt-1/, /design/).
Когда страницы станут своими, поправьте адреса и селекторы в этом файле.
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

B = os.environ.get("SITE_URL", "http://127.0.0.1:4321")
AXE = os.path.join(os.getcwd(), "node_modules", "axe-core", "axe.min.js")
# Безголовый браузер на машине с ≤4 ядрами получает data-motion="lite"; для проверки полного движения подменяем
FULL = "Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});Object.defineProperty(navigator,'deviceMemory',{get:()=>8});"
os.makedirs("test-results", exist_ok=True)

R, FAILS = {}, []


def check(name, value, expected):
    R[name] = value
    ok = value == expected
    if not ok:
        FAILS.append(f"{name}: получено {value!r}, ожидалось {expected!r}")


async def on_slide(pg):
    return await pg.evaluate("document.querySelector('[data-slide][data-on]').dataset.dir+'/'+document.querySelector('[data-slide][data-on]').dataset.idx")


async def axe_run(pg, url):
    await pg.goto(B + url)
    await pg.wait_for_timeout(4000)
    await pg.add_script_tag(path=AXE)
    return await pg.evaluate(
        "axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})"
        ".then(r=>r.violations.map(v=>v.id+' ('+v.nodes.length+')'))"
    )


async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch()
        errs = []

        # ── 1. Главная: заставка, слайдер, оверлеи ─────────────────────────────
        ctx = await br.new_context(viewport={"width": 411, "height": 860})
        await ctx.add_init_script(FULL)
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errs.append("PAGEERR " + str(e)))
        pg.on("console", lambda m: errs.append("CONSOLE " + m.text) if m.type == "error" else None)

        await pg.goto(B + "/")
        await pg.wait_for_timeout(500)
        check("motion", await pg.evaluate("document.documentElement.dataset.motion"), "full")
        check("заставка видна", await pg.evaluate("!!document.querySelector('body [data-preloader]')"), True)
        await pg.screenshot(path="test-results/01-preloader.png")
        await pg.wait_for_timeout(3300)
        check("заставка удалена", await pg.evaluate("!document.querySelector('body [data-preloader]')"), True)
        check("data-ready", await pg.evaluate("document.documentElement.hasAttribute('data-ready')"), True)
        check("заголовок героя проявился", await pg.evaluate("parseFloat(getComputedStyle(document.querySelector('[data-hero-text]')).opacity) > 0.99"), True)
        check("видно 6 превью", await pg.evaluate("[...document.querySelectorAll('[data-thumb]')].filter(t=>!t.hidden).length"), 6)
        check("линия прогресса", await pg.evaluate("!!document.querySelector('[data-progress]')"), True)
        check("превью без пустых role=img", await pg.evaluate("document.querySelectorAll('[role=img][aria-label=\"\"]').length"), 0)
        geo = await pg.evaluate("""(()=>{const r=e=>document.querySelector(e).getBoundingClientRect();
          const t=r('[data-hero-title]'),b=r('[data-hero-action]'),p=r('[data-hero-pause]');
          return {btnCentered:Math.abs(b.left+b.width/2-innerWidth/2)<=2, titleCentered:Math.abs(t.left+t.width/2-innerWidth/2)<=2,
                  titleAt44:Math.abs(t.top+t.height/2-innerHeight*0.44)<=4, btnClearOfPause:b.right<=p.left}})()""")
        check("кнопка героя по центру", geo["btnCentered"], True)
        check("название героя по центру", geo["titleCentered"], True)
        check("название героя на 44% высоты", geo["titleAt44"], True)
        check("кнопка не перекрывает паузу", geo["btnClearOfPause"], True)
        await pg.screenshot(path="test-results/02-hero.png")

        await pg.wait_for_timeout(5400)
        check("автосмена", await on_slide(pg), "0/1")
        check("диктор видит только активный слайд", await pg.evaluate(
            "[...document.querySelectorAll('[data-slide]')].every(s=>s.hasAttribute('data-on')?!s.hasAttribute('aria-hidden'):s.getAttribute('aria-hidden')==='true')"), True)

        await pg.click('[data-thumb][data-idx="3"]:not([hidden])')
        await pg.wait_for_timeout(300)
        check("клик по превью", await on_slide(pg), "0/3")
        check("пауза после ручного действия", await pg.get_attribute("[data-hero-pause]", "aria-label"), "Запустить смену слайдов")
        await pg.wait_for_timeout(5600)
        check("остановлено", await on_slide(pg), "0/3")
        await pg.click("[data-hero-pause]")
        await pg.wait_for_timeout(5600)
        check("запущено снова", await on_slide(pg), "0/4")

        await pg.keyboard.press("ArrowRight")
        await pg.wait_for_timeout(120)
        check("название затухает при смене", await pg.evaluate("parseFloat(getComputedStyle(document.querySelector('[data-hero-text]')).opacity) < 0.99"), True)
        await pg.wait_for_timeout(700)
        check("стрелка → направление", await pg.inner_text("[data-hero-title]"), "Айдентика")
        check("кнопка героя ведёт в фильтр", await pg.get_attribute("[data-hero-action]", "href"), "/work/?direction=identika")
        await pg.screenshot(path="test-results/03-direction.png")

        # меню
        await pg.click('[data-overlay-toggle="menu"]')
        await pg.wait_for_timeout(900)
        check("меню открыто", await pg.evaluate("document.querySelector('.overlay[data-overlay=menu]').hasAttribute('data-open')"), True)
        check("фон недоступен (inert)", await pg.evaluate("document.querySelector('main').inert"), True)
        check("aria-expanded меню", await pg.get_attribute('[data-overlay-toggle="menu"]', "aria-expanded"), "true")
        check("подпись кнопки меню", await pg.get_attribute('[data-overlay-toggle="menu"]', "aria-label"), "Закрыть меню")
        await pg.screenshot(path="test-results/04-menu.png")
        await pg.keyboard.press("Escape")
        await pg.wait_for_timeout(500)
        check("Esc закрывает меню", await pg.evaluate("!document.querySelector('.overlay[data-overlay=menu]').hasAttribute('data-open') && !document.querySelector('main').inert"), True)

        # поиск
        await pg.click('[data-overlay-toggle="search"]')
        await pg.wait_for_timeout(900)
        check("фокус в поле поиска", await pg.evaluate("!!document.activeElement && document.activeElement.hasAttribute('data-search-input')"), True)
        await pg.fill("[data-search-input]", "проект 02")
        await pg.wait_for_timeout(200)
        check("поиск находит одну работу", await pg.evaluate("[...document.querySelectorAll('[data-search-item]')].filter(e=>!e.hidden).length"), 1)
        await pg.screenshot(path="test-results/05-search.png")
        await pg.fill("[data-search-input]", "нетсовпадений")
        await pg.wait_for_timeout(100)
        check("пустой результат", await pg.evaluate("!document.querySelector('[data-search-empty]').hidden"), True)
        await pg.fill("[data-search-input]", "")
        await pg.click('[data-overlay-toggle="search"]')
        await pg.wait_for_timeout(500)

        # шапка на главной, если под героем есть контент
        await pg.evaluate("(()=>{const s=document.createElement('section');s.id='filler';s.style.height='150vh';document.querySelector('main').append(s);})()")
        await pg.evaluate("window.scrollTo(0, innerHeight*1.2)")
        await pg.wait_for_timeout(600)
        check("шапка главной белеет после героя", await pg.evaluate("document.querySelector('[data-header]').hasAttribute('data-solid')"), True)
        await pg.evaluate("window.scrollTo(0, 0)")
        await pg.wait_for_timeout(600)
        check("шапка главной прозрачна над героем", await pg.evaluate("document.querySelector('[data-header]').hasAttribute('data-solid')"), False)

        # ── 2. Переход без перезагрузки, фильтр, кейс ──────────────────────────
        await pg.click('[data-overlay-toggle="menu"]')
        await pg.wait_for_timeout(700)
        await pg.click(".menu__all")
        await pg.wait_for_timeout(1500)
        check("адрес списка работ", pg.url, B + "/work/")
        check("шапка белая на списке", await pg.evaluate("document.querySelector('[data-header]').hasAttribute('data-solid')"), True)
        check("меню закрылось после перехода", await pg.evaluate("!document.querySelector('.overlay[data-overlay=menu]').hasAttribute('data-open')"), True)
        check("карточек", await pg.evaluate("document.querySelectorAll('[data-work-list] [data-direction]').length"), 6)
        await pg.screenshot(path="test-results/06-work.png")
        await pg.click("[data-filter-toggle]")
        await pg.wait_for_timeout(700)
        check("фильтр открыт", await pg.evaluate("document.querySelector('[data-filter]').hasAttribute('data-open')"), True)
        await pg.screenshot(path="test-results/07-filter.png")
        await pg.click('[data-filter-value="identika"]')
        await pg.wait_for_timeout(900)
        check("фильтр «Айдентика»", await pg.evaluate("[...document.querySelectorAll('[data-work-list] [data-direction]')].filter(c=>!c.hidden).length"), 2)
        check("адрес с фильтром", pg.url, B + "/work/?direction=identika")
        await pg.click("[data-filter-toggle]")
        await pg.wait_for_timeout(400)
        await pg.click('[data-filter-value="all"]')
        await pg.wait_for_timeout(800)
        names = await pg.evaluate("[...document.querySelectorAll('[data-work-list] .work__cover')].map(e=>getComputedStyle(e).viewTransitionName)")
        check("имена переходов уникальны", len(set(names)) == len(names) and all(n.startswith("cover-") for n in names), True)

        await pg.click("[data-direction]:not([hidden]) >> nth=0")
        await pg.wait_for_timeout(2000)
        check("адрес кейса", pg.url, B + "/work/proekt-1/")
        check("шапка кейса прозрачна над героем", await pg.evaluate("document.querySelector('[data-header]').hasAttribute('data-solid')"), False)
        await pg.screenshot(path="test-results/08-case.png")
        await pg.evaluate("window.scrollTo(0, innerHeight*1.2)")
        await pg.wait_for_timeout(700)
        check("шапка кейса белеет после героя", await pg.evaluate("document.querySelector('[data-header]').hasAttribute('data-solid')"), True)
        await pg.click("[data-disclosure-toggle]")
        await pg.wait_for_timeout(500)
        check("«Читать дальше» раскрыто", await pg.get_attribute("[data-disclosure-toggle]", "aria-expanded"), "true")
        clock = await pg.evaluate("document.querySelector('[data-clock]')?.textContent || ''")
        check("часы идут", len(clock) == 8 and clock.count(":") == 2, True)
        await pg.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        await pg.wait_for_timeout(500)
        await pg.screenshot(path="test-results/09-footer.png")

        # повторный визит: заставка не показывается
        await pg.goto(B + "/")
        await pg.wait_for_timeout(800)
        check("заставка не повторяется", await pg.evaluate("!document.querySelector('body [data-preloader]') || getComputedStyle(document.querySelector('body [data-preloader]')).display==='none'"), True)

        # появление при прокрутке (/design)
        await pg.goto(B + "/design/")
        await pg.wait_for_timeout(600)
        check("data-reveal скрыт до прокрутки", await pg.evaluate("getComputedStyle(document.getElementById('reveal-sample')).opacity"), "0")
        await pg.evaluate("document.getElementById('reveal-sample').scrollIntoView({block:'center'})")
        await pg.wait_for_timeout(1200)
        check("data-reveal проявился", await pg.evaluate("parseFloat(getComputedStyle(document.getElementById('reveal-sample')).opacity) > 0.99"), True)

        # ── 3. Свайп пальцем ───────────────────────────────────────────────────
        tc = await br.new_context(viewport={"width": 411, "height": 860}, has_touch=True, is_mobile=True)
        await tc.add_init_script(FULL)
        tp = await tc.new_page()
        tp.on("pageerror", lambda e: errs.append("TOUCH PAGEERR " + str(e)))
        await tp.goto(B + "/")
        await tp.wait_for_timeout(3800)
        cdp = await tc.new_cdp_session(tp)
        await cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 330, "y": 420}]})
        for x in range(320, 60, -20):
            await cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": 420}]})
            await tp.wait_for_timeout(16)
        await cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        await tp.wait_for_timeout(900)
        check("свайп пальцем меняет направление", await tp.inner_text("[data-hero-title]"), "Айдентика")
        await tc.close()

        # ── 4. Страховка: модуль скриптов не загрузился ───────────────────────
        nc = await br.new_context(viewport={"width": 411, "height": 860})
        await nc.add_init_script(FULL)
        np_ = await nc.new_page()
        await np_.route("**/_astro/*.js", lambda route: route.abort())
        await np_.goto(B + "/")
        await np_.wait_for_timeout(5200)
        check("без скриптов заставка снята", await np_.evaluate("!document.querySelector('body [data-preloader]')"), True)
        check("без скриптов заголовок виден", await np_.evaluate("getComputedStyle(document.querySelector('[data-hero-text]')).opacity"), "1")
        await np_.goto(B + "/design/")
        await np_.wait_for_timeout(600)
        check("без скриптов data-reveal виден", await np_.evaluate("getComputedStyle(document.getElementById('reveal-sample')).opacity"), "1")
        await nc.close()

        # ── 5. Уменьшенное движение ────────────────────────────────────────────
        rc = await br.new_context(viewport={"width": 411, "height": 860}, reduced_motion="reduce")
        rp = await rc.new_page()
        rp.on("pageerror", lambda e: errs.append("RM PAGEERR " + str(e)))
        await rp.goto(B + "/")
        await rp.wait_for_timeout(600)
        check("reduced: заставки нет", await rp.evaluate("!document.querySelector('body [data-preloader]')"), True)
        check("reduced: кнопка паузы скрыта", await rp.evaluate("document.querySelector('[data-hero-pause]').hidden"), True)
        await rp.wait_for_timeout(5800)
        check("reduced: автосмены нет", await on_slide(rp), "0/0")
        await rc.close()

        # ── 6. Доступность (axe-core), если установлен ─────────────────────────
        if os.path.exists(AXE):
            ac = await br.new_context(viewport={"width": 411, "height": 860})
            ap = await ac.new_page()
            for url in ["/", "/work/", "/work/proekt-1/", "/design/"]:
                check("axe " + url, await axe_run(ap, url), [])
            await ac.close()
        else:
            R["axe"] = "пропущено: нет node_modules/axe-core (npm i -D axe-core)"

        check("ошибки консоли", errs, [])
        await br.close()

    print(json.dumps(R, ensure_ascii=False, indent=1))
    print("\nПРОВАЛЫ:" if FAILS else "\nВсе проверки пройдены.")
    for f in FAILS:
        print(" - " + f)
    sys.exit(1 if FAILS else 0)


asyncio.run(main())
