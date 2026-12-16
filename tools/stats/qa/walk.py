"""レッスンを1枚ずつ進めて、最後まで行けるか調べる（num/choice は正解を入れる、sim は ACT の操作をする）。
使い方: python3 tools/stats/qa/walk.py <言語> <幅> 3-1,3-2   （サーバーは localhost:8765）。ウィジェットの画面は /tmp/c3/ に保存。
新しいウィジェットを足したら ACT にその操作を書く。"""
import json, sys, time
from playwright.sync_api import sync_playwright
lang = sys.argv[1] if len(sys.argv) > 1 else 'ja'; width = int(sys.argv[2]) if len(sys.argv) > 2 else 390
ids = sys.argv[3].split(',') if len(sys.argv) > 3 else ['3-1','3-2','3-3','3-4']
J = json.load(open(str(__import__('pathlib').Path(__file__).resolve().parents[3] / 'stats/i18n/ja.json')))
ACT = {'cross': [('[data-m="1"]',1,200)], 'expect': [('[data-m="e"]',1,150),('[data-m="g"]',1,150)], 'chishuffle': [('[data-k="1000"]',1,2600)],
       'chicurve': [('[data-k="w3i3"]',1,150),('[data-k="locso"]',1,150)], 'anova': [('[data-m="b"]',1,150),('[data-m="w"]',1,150)],
       'fplay': [('js:e=>{const r=e.querySelectorAll("input[type=range]");const set=(i,v)=>{r[i].value=v;r[i].dispatchEvent(new Event("input"))};set(1,2);set(0,10);set(0,0)}',1,200)],
       'fshuffle': [('[data-k="1000"]',1,2600),('[data-p="office"]',1,200),('[data-k="1000"]',1,2600)],
       'sample1': [('[data-s]',3,300)], 'sampdist': [('[data-k="1000"]',1,1800)], 'nsize': [('[data-n="4"]',1,200),('[data-n="25"]',1,200),('[data-n="100"]',1,300)],
       'nminus1': [('[data-k="1"]',1,200),('[data-k="2000"]',1,300)], 'ci20': [('[data-k="20"]',1,1500)], 'propci': [('[data-ci]',1,300)],
       'xlsx': [('[data-have]',1,100)], 'perm': [('[data-k="1"]',1,200),('[data-k="1000"]',1,1600)], 'scatter3': [('[data-i="curry"]',1,200),('[data-i="crepe"]',1,200)], 'guessr': [('[data-o]',1,200),('[data-n]',1,200),('[data-o]',1,200),('[data-n]',1,200),('[data-o]',1,300)], 'fitline': [('[data-ls]',1,300)], 'confound': [('[data-c]',1,300)], 'falsepos': [('[data-k="20"]',1,200),('[data-k="100"]',1,200)], 'rhand': [('[data-n]',4,250)]}
import os; os.makedirs('/tmp/c3', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': width, 'height': 900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8765/stats/index.html'); pg.evaluate("localStorage.removeItem('ds-stats-v2')")
    for lid in ids:
        ci, li = [int(t) - 1 for t in lid.split('-')]
        cards = J['chapters'][ci]['lessons'][li]['cards']
        pg.goto('about:blank'); pg.goto(f'http://localhost:8765/stats/index.html?lang={lang}#{lid}'); pg.wait_for_timeout(500)
        for i, c in enumerate(cards):
            card = pg.locator('#cards .card').nth(i)
            if c['t'] == 'sim':
                if c['id'] not in ACT: print('no ACT for', c['id'], '(add it to ACT)', lid); break
                for sel, times, wait in ACT[c['id']]:
                    for _ in range(times):
                        if sel.startswith('js:'): card.evaluate(sel[3:])
                        else: card.locator(sel).first.click()
                        pg.wait_for_timeout(wait)
                card.scroll_into_view_if_needed(); pg.wait_for_timeout(200)
                card.screenshot(path=f'/tmp/c3/{lang}_{width}_{lid}_{i}_{c["id"]}.png')
            elif c['t'] == 'choice':
                card.locator(f'[data-j="{max(0, c["a"])}"]').click()
                if c.get('fig'): card.screenshot(path=f'/tmp/c3/{lang}_{width}_{lid}_{i}_fig.png')
            elif c['t'] == 'num':
                card.locator('input').fill(str(c['a'])); card.locator('[data-c]').click()
                if 'ok' not in card.locator('.fb').inner_html(): print('NUM FAIL', lid, i, c['a'])
            cont = card.locator('.cont')
            if cont.count() == 0: print('no cont', lid, i); break
            if cont.is_disabled(): print('STUCK', lid, i, c['t'], c.get('id')); break
            cont.click(); pg.wait_for_timeout(150)
        print(lid, 'done' if pg.locator('.fin').count() else 'not finished', 'overflow' if pg.evaluate('document.documentElement.scrollWidth') > width + 1 else '')
    print('errors', errs)
    b.close()
