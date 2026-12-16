"""数の入力のテスト（全角・マイナス記号のいろいろ・小数のカンマ・±ボタン・変換中のEnter・%を割合で入力）。サーバーは localhost:8765。"""
import json
from playwright.sync_api import sync_playwright
J=json.load(open(str(__import__('pathlib').Path(__file__).resolve().parents[3] / 'stats/i18n/ja.json')))
def idx(lid, pred):
    ci,li=[int(t)-1 for t in lid.split('-')]; cards=J['chapters'][ci]['lessons'][li]['cards']
    return next(i for i,c in enumerate(cards) if pred(c))
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    def open_card(lid, i):
        pg.goto('http://localhost:8765/stats/index.html'); pg.evaluate("localStorage.setItem('ds-stats-v2', JSON.stringify({'%s':{i:%d,done:false}}))"%(lid,i))
        pg.goto('about:blank'); pg.goto(f'http://localhost:8765/stats/index.html?lang=ja#{lid}'); pg.wait_for_timeout(500)
        return pg.locator('#cards .card').nth(i)
    def check(lid, pred, text, label):
        i=idx(lid,pred); card=open_card(lid,i); card.locator('input').fill(text); card.locator('[data-c]').click(); pg.wait_for_timeout(100)
        print(label, repr(text), '→', 'OK' if 'ok' in card.locator('.fb').inner_html() else card.locator('.fb').inner_text())
    check('1-3', lambda c: c.get('a')==9.9, '９．９', 'fullwidth')
    check('1-3', lambda c: c.get('a')==9.9, '約9.9千円', 'with words')
    check('2-1', lambda c: c.get('a')==86, '0.86', 'ratio for %')
    check('3-4', lambda c: c.get('a')==0.093, '0,093', 'comma decimal')
    check('4-3', lambda c: c.get('a')==-0.8, 'ー0.8', 'katakana minus')
    check('4-3', lambda c: c.get('a')==-0.8, 'abc', 'non-number')
    # ± button
    i=idx('4-3', lambda c: c.get('a')==-0.8); card=open_card('4-3', i); card.locator('input').fill('0.8'); card.locator('[data-pm]').click(); v=card.locator('input').input_value(); card.locator('[data-c]').click(); pg.wait_for_timeout(100)
    print('± button value', repr(v), '→', 'OK' if 'ok' in card.locator('.fb').inner_html() else 'NG')
    # Enter during IME composition should not check
    card=open_card('4-3', i); inp=card.locator('input'); inp.fill('0.8')
    pg.evaluate("""() => { const inp=[...document.querySelectorAll('#cards .card input')].pop(); inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,keyCode:229,bubbles:true})); }""")
    print('IME enter ignored:', card.locator('.fb').inner_text()=='' )
    # devtable with ± and fullwidth
    i=idx('1-4', lambda c: c.get('id')=='devtable'); card=open_card('1-4', i)
    vals=[18,8,18,13,38]
    for k,v in enumerate(vals):
        d=v-19
        inp=card.locator(f'input[data-k="d"][data-i="{k}"]'); inp.fill(str(abs(d)))
        if d<0: inp.locator('xpath=..').locator('[data-pm]').click()
        card.locator(f'input[data-k="s"][data-i="{k}"]').fill('１２１' if d*d==121 else str(d*d))
    pg.wait_for_timeout(200); print('devtable:', card.locator('#dr').inner_text())
    card.screenshot(path='/tmp/devt.png')
    print('errors', errs); b.close()
