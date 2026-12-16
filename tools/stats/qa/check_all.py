"""全言語 × 地図と全レッスン × 幅1000/390 を開いて、JSエラー・横はみ出し・訳し残し（日本語・漢字・{漢字|よみ}）を調べる。
先に  cd <リポジトリ> && python3 -m http.server 8765  でサーバーを立てておく。
「bad」は 1-6・5-4 のExcelメニュー名（日本語のまま残している）だけなら正常（2026-12-16 時点で 36）。"""
from playwright.sync_api import sync_playwright
import re
L=['ja','easy','en','zh','vi','id','fr','ne','bn','si','my']
ids=['1-1','1-2','1-3','1-4','1-5','1-6','2-1','2-2','2-3','2-4','3-1','3-2','3-3','3-4','3-5','4-1','4-2','4-3','4-4','5-1','5-2','5-3','5-4','6-1','6-2','6-3','6-4']
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]; bad=[]
    for w in [1000,390]:
        pg=b.new_page(viewport={'width':w,'height':900})
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8765/stats/index.html'); pg.evaluate("localStorage.setItem('ds-stats-v2',JSON.stringify(Object.fromEntries(%s.map(i=>[i,{i:99,done:true}]))))"%ids)
        for l in L:
            for h in ['']+ids:
                pg.goto('about:blank'); pg.goto(f'http://localhost:8765/stats/index.html?lang={l}#{h}'); pg.wait_for_timeout(350)
                sw=pg.evaluate('document.documentElement.scrollWidth')
                t=pg.evaluate("document.getElementById('main').innerText")
                jp = re.findall(r'[぀-ヿ]+', t) if l not in ('ja','easy') else []
                han = re.findall(r'[一-鿿]+', t) if l not in ('ja','easy','zh') else []
                br = re.findall(r'\{[^}]*\|', t)
                if sw>w+1 or jp or han or br: bad.append((w,l,h,sw,jp[:5],han[:5],br[:3]))
    print('errs',errs[:5]); print('bad',len(bad)); [print(x) for x in bad[:30]]
    b.close()
