"""確認テスト（紙）の問題用紙と解答・採点基準を PDF で作る（第1章〜第6章）。

使い方:  python3 tools/stats/test/make_test.py A B            → 全章の A版・B版（やさしい日本語と英語の併記）
        python3 tools/stats/test/make_test.py --ch=3 A        → 第3章だけ
        python3 tools/stats/test/make_test.py --ch=2,4 2027前期 → ラベルごとに別の数字の版ができる（同じラベルなら毎回同じ）
        python3 tools/stats/test/make_test.py --lang=both,easy,en A  → 併記版に加えて、日本語だけ・英語だけの版も
出力:    tools/stats/test/out/第N章テスト_<ラベル>_日英併記.pdf と …_解答・採点基準.pdf
        同じラベルなら、どの言語の版も同じ問題・同じ数字（1つの解答で採点できる）。
データはサイトと同じキッチンカーの過去データ（sim/kitchencar/model.js）を使う。
"""
import sys
from common import HERE, render
import ch1, ch2, ch3, ch4, ch5, ch6
from playwright.sync_api import sync_playwright

CHAPTERS = {1: ch1, 2: ch2, 3: ch3, 4: ch4, 5: ch5, 6: ch6}
FILE = {'both': '日英併記', 'easy': 'やさしい日本語', 'en': 'English'}


def main(args):
    langs, chs = ['both'], list(CHAPTERS)
    while args and args[0].startswith('--'):
        k, _, v = args[0][2:].partition('=')
        if k == 'lang': langs = v.split(',')
        elif k == 'ch': chs = [int(c) for c in v.split(',')]
        args = args[1:]
    labels = args or ['A', 'B']
    out = HERE / 'out'; out.mkdir(exist_ok=True)
    jobs = [(l, False) for l in langs] + [('both', True)]
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        for n in chs:
            mod = CHAPTERS[n]
            for lab in labels:
                V = mod.make(lab)
                for lang, key in jobs:
                    pg.set_content(render(mod, V, lang, key)); pg.wait_for_timeout(300)
                    name = '解答・採点基準' if key else FILE[lang]
                    f = out / f'第{n}章テスト_{lab}_{name}.pdf'
                    foot = f'第{n}章 テスト（{lab}）{name} / Chapter {n} Test ({lab})'
                    pg.pdf(path=str(f), prefer_css_page_size=True, print_background=True,
                           display_header_footer=True, header_template='<span></span>',
                           footer_template=f'<div style="font-size:8px;width:100%;text-align:center;color:#666">{foot}　<span class="pageNumber"></span> / <span class="totalPages"></span></div>')
                    print(f)
        b.close()


if __name__ == '__main__':
    main(sys.argv[1:])
