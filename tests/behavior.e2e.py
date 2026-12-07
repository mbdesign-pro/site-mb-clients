"""Сценарий проверки поведения: заставка, слайдер, оверлеи, фильтр, переходы, кейс, reduced motion.
Запуск: сборка и предпросмотр (npm run build && npm run preview), затем python3 tests/behavior.e2e.py.
Требуется: pip install playwright && playwright install chromium. Скриншоты — в test-results/."""
import asyncio, json
from playwright.async_api import async_playwright
import os
B=os.environ.get('SITE_URL','http://127.0.0.1:4321')
os.makedirs('test-results',exist_ok=True)
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch()
        ctx=await br.new_context(viewport={'width':411,'height':860},device_scale_factor=1)
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
        pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' else None)
        R={}
        await pg.goto(B+'/'); await pg.wait_for_timeout(500)
        R['pre_visible_at_0.5s']=await pg.evaluate("!!document.querySelector('[data-preloader]') && getComputedStyle(document.querySelector('[data-preloader]')).display!='none'")
        await pg.screenshot(path='test-results/t1.png')
        await pg.wait_for_timeout(3300)
        R['pre_removed']=await pg.evaluate("!document.querySelector('[data-preloader]')")
        R['ready']=await pg.evaluate("'ready' in document.documentElement.dataset")
        R['motion']=await pg.evaluate("document.documentElement.dataset.motion")
        R['title0']=await pg.inner_text('[data-hero-title]')
        R['thumbs_visible']=await pg.evaluate("[...document.querySelectorAll('[data-thumb]')].filter(t=>!t.hidden).length")
        R['progress_bar']=await pg.evaluate("!!document.querySelector('[data-progress]')")
        await pg.screenshot(path='test-results/t2.png')
        # автосмена: ждём 5.4 с
        await pg.wait_for_timeout(5400)
        R['idx_after_autoplay']=await pg.evaluate("document.querySelector('[data-slide][data-on]').dataset.idx")
        # ручной клик по превью останавливает
        await pg.click('[data-thumb][data-idx="3"]:not([hidden])')
        await pg.wait_for_timeout(300)
        R['after_click_idx']=await pg.evaluate("document.querySelector('[data-slide][data-on]').dataset.idx")
        R['pause_label']=await pg.get_attribute('[data-hero-pause]','aria-label')
        await pg.wait_for_timeout(5600)
        R['idx_after_stop']=await pg.evaluate("document.querySelector('[data-slide][data-on]').dataset.idx")
        await pg.click('[data-hero-pause]'); await pg.wait_for_timeout(5600)
        R['idx_after_resume']=await pg.evaluate("document.querySelector('[data-slide][data-on]').dataset.idx")
        # смена направления клавишей
        await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(700)
        R['title_after_arrow']=await pg.inner_text('[data-hero-title]'); R['action_href']=await pg.get_attribute('[data-hero-action]','href')
        await pg.screenshot(path='test-results/t3.png')
        # меню
        await pg.click('[data-overlay-toggle="menu"]'); await pg.wait_for_timeout(900)
        R['menu_open']=await pg.evaluate("document.querySelector('.overlay[data-overlay=menu]').hasAttribute('data-open')")
        R['main_inert']=await pg.evaluate("document.querySelector('main').inert")
        R['menu_expanded']=await pg.get_attribute('[data-overlay-toggle="menu"]','aria-expanded')
        R['menu_label']=await pg.get_attribute('[data-overlay-toggle="menu"]','aria-label')
        R['header_overlay']=await pg.evaluate("document.querySelector('[data-header]').dataset.overlayOpen")
        await pg.screenshot(path='test-results/t4.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        R['menu_closed_by_esc']=await pg.evaluate("!document.querySelector('.overlay[data-overlay=menu]').hasAttribute('data-open') && !document.querySelector('main').inert")
        # поиск
        await pg.click('[data-overlay-toggle="search"]'); await pg.wait_for_timeout(900)
        R['search_focus']=await pg.evaluate("document.activeElement && document.activeElement.hasAttribute('data-search-input')")
        await pg.fill('[data-search-input]','проект 02'); await pg.wait_for_timeout(200)
        R['search_visible']=await pg.evaluate("[...document.querySelectorAll('[data-search-item]')].filter(e=>!e.hidden).length")
        await pg.screenshot(path='test-results/t5.png')
        await pg.fill('[data-search-input]','нетсовпадений'); await pg.wait_for_timeout(100)
        R['search_empty_shown']=await pg.evaluate("!document.querySelector('[data-search-empty]').hidden")
        await pg.fill('[data-search-input]',''); await pg.click('[data-overlay-toggle="search"]'); await pg.wait_for_timeout(500)
        # переход через ClientRouter на /work/
        await pg.click('[data-overlay-toggle="menu"]'); await pg.wait_for_timeout(700)
        await pg.click('.menu__all'); await pg.wait_for_timeout(1500)
        R['url_work']=pg.url
        R['header_solid_work']=await pg.evaluate("document.querySelector('[data-header]').hasAttribute('data-solid')")
        R['menu_closed_after_nav']=await pg.evaluate("!document.querySelector('.overlay[data-overlay=menu]').hasAttribute('data-open')")
        R['cards']=await pg.evaluate("document.querySelectorAll('[data-work-list] [data-direction]').length")
        await pg.screenshot(path='test-results/t6.png')
        await pg.click('[data-filter-toggle]'); await pg.wait_for_timeout(700)
        R['filter_open']=await pg.evaluate("document.querySelector('[data-filter]').hasAttribute('data-open')")
        await pg.screenshot(path='test-results/t7.png')
        await pg.click('[data-filter-value="identika"]'); await pg.wait_for_timeout(900)
        R['cards_visible_identika']=await pg.evaluate("[...document.querySelectorAll('[data-work-list] [data-direction]')].filter(c=>!c.hidden).length")
        R['url_param']=pg.url
        # карточка → кейс
        await pg.click('[data-filter-toggle]'); await pg.wait_for_timeout(400); await pg.click('[data-filter-value="all"]'); await pg.wait_for_timeout(800)
        names=await pg.evaluate("[...document.querySelectorAll('[data-work-list] .work__cover')].map(e=>getComputedStyle(e).viewTransitionName)")
        R['vt_names_unique']=len(set(names))==len(names) and all(names); R['vt_names']=names[:2]
        await pg.click('[data-direction]:not([hidden]) >> nth=0'); await pg.wait_for_timeout(2000)
        R['url_case']=pg.url
        R['case_header_solid_top']=await pg.evaluate("document.querySelector('[data-header]').hasAttribute('data-solid')")
        await pg.screenshot(path='test-results/t8.png')
        await pg.evaluate("window.scrollTo(0, innerHeight*1.2)"); await pg.wait_for_timeout(700)
        R['case_header_solid_scrolled']=await pg.evaluate("document.querySelector('[data-header]').hasAttribute('data-solid')")
        await pg.click('[data-disclosure-toggle]'); await pg.wait_for_timeout(500)
        R['disclosure_open']=await pg.get_attribute('[data-disclosure-toggle]','aria-expanded')
        R['clock']=await pg.evaluate("document.querySelector('[data-clock]')?.textContent")
        await pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='test-results/t9.png')
        # назад на главную: заставка не повторяется
        await pg.goto(B+'/'); await pg.wait_for_timeout(800)
        R['pre_second_visit']=await pg.evaluate("!!document.querySelector('[data-preloader]') && getComputedStyle(document.querySelector('[data-preloader]')).display!='none'")
        # reduced motion
        c2=await br.new_context(viewport={'width':411,'height':860},reduced_motion='reduce'); p2=await c2.new_page()
        p2.on('pageerror',lambda e:errs.append('RM PAGEERR '+str(e)))
        await p2.goto(B+'/'); await p2.wait_for_timeout(600)
        R['rm_pre_gone']=await p2.evaluate("!document.querySelector('[data-preloader]')")
        R['rm_pause_hidden']=await p2.evaluate("document.querySelector('[data-hero-pause]').hidden")
        await p2.wait_for_timeout(5800)
        R['rm_idx']=await p2.evaluate("document.querySelector('[data-slide][data-on]').dataset.idx")
        R['errors']=errs
        print(json.dumps(R,ensure_ascii=False,indent=1))
        await br.close()
asyncio.run(main())
