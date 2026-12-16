"""紙テストの共通部分：データ、数の書き方、問題用紙の部品、PDF の書き出し。

各章のファイル（ch1.py 〜 ch5.py）は次のものを持つ。
  N       章の番号
  TEXT    {'easy': {...}, 'en': {...}}  問題文（やさしい日本語・英語）。共通の文言は BASE にある
  TERMS   用語対訳 [(日本語, [9言語]), ...]
  make(label) → V        版ごとの数（同じラベルなら毎回同じ）
  body(P, V) → [html]    問題用紙の中身（P は Paper。key=True なら解答・採点基準も出る）
"""
import sys, re, json, math, subprocess
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(HERE.parent)); sys.path.insert(0, str(HERE))
from ruby import rubify
from glossary import LANGS

# ---------- data (same as the website) ----------
JS = """global.window=global; require(process.argv[1]); const r=KC.pastRows(); const d={};
for(const x of r){const k=x[0]; d[k]=d[k]||{day:k,wd:x[2],loc:x[3],rev:0,fc:0,rent:x[17]}; d[k].rev+=x[15]; d[k].fc+=x[16];}
console.log(JSON.stringify({rows:r, days:Object.values(d).map(o=>({...o,profit:(o.rev-o.fc-o.rent)/1000}))}));"""
DATA = json.loads(subprocess.run(['node', '-e', JS, str(ROOT / 'sim/kitchencar/model.js')], capture_output=True, text=True, check=True).stdout)
COLS = ['day','month','weekday','location','forecast_weather','forecast_temp','weather','temp','event','item','price','prepared','sold','sold_out','waste','revenue','food_cost','rent','reputation','memo','forecast_pop']
ROWS = [dict(zip(COLS, r)) for r in DATA['rows']]
DAYS = DATA['days']

def m(x):  # minus sign
    return str(x).replace('-', '−')
def f1(x):
    return m(f'{x:.1f}')
def fd(x, d=1):
    return m(f'{x:.{d}f}')
def num(x):  # 18.0 → 18, 2.5 → 2.5
    return m(f'{x:g}') if abs(x - round(x, 6)) < 1e-9 else m(str(x))

CSS = (HERE / 'test.css').read_text().replace('FONTDIR', (HERE / 'fonts').as_uri())
KANA = ['ア', 'イ', 'ウ', 'エ']

# words that every chapter uses
BASE = {
'easy': {'kind_q': '問題', 'kind_k': '解答・採点基準',
         'sub': '時間は45分です。電卓を使ってもいいです。計算の問題は、式も書いてください。',
         'id': '学籍番号', 'name': '名前', 'score': '点数', 'pt': '{n}点', 'pteach': '1つ{n}点',
         'ans': '答え', 'work': '式', 'reason': '答えと理由', 'gloss': '用語対訳　Glossary', 'total': '合計'},
'en':   {'kind_q': 'Question sheet', 'kind_k': 'Answer key',
         'sub': 'Time: 45 minutes. You may use a calculator. For calculation questions, also write your working.',
         'id': 'Student ID', 'name': 'Name', 'score': 'Score', 'pt': '{n} pts', 'pteach': '{n} pts each',
         'ans': 'Answer', 'work': 'Working', 'reason': 'Answer and reason', 'gloss': 'Glossary　用語対訳', 'total': 'Total'},
}


class Paper:
    """問題用紙の部品。lang: 'both'（やさしい日本語と英語の併記）, 'easy', 'en'"""

    def __init__(self, text, lang='both', key=False):
        self.J = {**BASE['easy'], **text['easy']}
        self.E = {**BASE['en'], **text['en']}
        self.lang, self.key = lang, key
        self.T = self.E if lang == 'en' else self.J

    def raw(self, _k, **f):
        ja, en = self.J[_k], self.E[_k]
        return (ja.format(**f), en.format(**f)) if f else (ja, en)

    def tx(self, _k, block=True, **f):      # a sentence or a label in the chosen language(s)
        ja, en = self.raw(_k, **f)
        if self.lang == 'easy': return ja
        if self.lang == 'en': return en or ja
        if not en: return ja
        if block: return f'{ja}<span class="en">{re.sub(r"^[(][0-9][)] ?", "", en)}</span>'
        return f'{ja} <span class="eni">{en}</span>'

    def plain(self, _k, **f):               # inside SVG: no HTML
        ja, en = self.raw(_k, **f)
        return ja if self.lang == 'easy' else en if self.lang == 'en' else f'{ja}  {en}'

    def A(self, s):                        # answer (only on the answer key)
        return f'<span class="key noruby">{s}</span>' if self.key else ''

    def pt(self, n):
        return self.T['pt'].format(n=n)

    def q(self, no, n, k):
        return f'<h2><span class="no">{no}</span><span>{self.tx(k, False)}</span><span class="pt">{self.pt(n)}</span></h2>'

    def sq(self, _k, _pts, _each=False, **f):
        return f'<p class="sq"><span class="pt2">{(self.T["pteach"] if _each else self.T["pt"]).format(n=_pts)}</span>{self.tx(_k, **f)}</p>'

    def intro(self, _k, **f):
        return f'<p class="intro">{self.tx(_k, **f)}</p>'

    def box(self, _h, _k, **f):
        return f'<div class="ans" style="height:{_h}mm"><span>{self.tx(_k, False, **f)}</span></div>'

    def opts(self, _k, **f):
        ja = [s.format(**f) for s in self.J[_k]]; en = [s.format(**f) for s in self.E[_k]]
        if self.lang == 'both':
            return '<div class="opts">' + ''.join(f'<div><b>{KANA[i]}</b>　{a} <span class="eni">{b}</span></div>' for i, (a, b) in enumerate(zip(ja, en))) + '</div>'
        items = ja if self.lang == 'easy' else en
        return '<p class="ch">' + '　　'.join(f'{KANA[i]}　{a}' for i, a in enumerate(items)) + '</p>'

    def optl(self, _k, **f):                # options, one per line (for long options)
        ja = [s.format(**f) for s in self.J[_k]]; en = [s.format(**f) for s in self.E[_k]]
        if self.lang == 'both':
            return self.opts(_k, **f)
        items = ja if self.lang == 'easy' else en
        return '<div class="opts">' + ''.join(f'<div><b>{KANA[i]}</b>　{a}</div>' for i, a in enumerate(items)) + '</div>'

    def lab(self, _k, **f):                 # a short label (two lines when bilingual)
        ja, en = self.raw(_k, **f)
        return ja if self.lang == 'easy' else en if self.lang == 'en' else f'{ja}<br><small>{en}</small>'

    def labs(self, k):                     # list of labels
        return [self.J[k][i] if self.lang == 'easy' or not self.E[k][i] else self.E[k][i] if self.lang == 'en' else f'{self.J[k][i]}<br><small>{self.E[k][i]}</small>' for i in range(len(self.J[k]))]

    def head(self, label):
        kind = 'kind_k' if self.key else 'kind_q'
        tj = self.J['title'].format(label=label) + '　' + self.J[kind]
        te = self.E['title'].format(label=label) + ' — ' + self.E[kind]
        ttl = tj if self.lang == 'easy' else te if self.lang == 'en' else f'{tj}<span class="en">{te}</span>'
        return f"""<div class="hd"><div class="ttl">{ttl}</div><div class="sub">{self.tx("sub")}</div>
      <table class="name"><tr><th>{self.lab("id")}</th><td></td><th>{self.lab("name")}</th><td class="w"></td><th>{self.lab("score")}</th><td>　　 / 100</td></tr></table></div>"""

    def page(self, label, parts, terms):
        body = '\n'.join([self.head(label)] + parts)
        if self.lang != 'en': body = rubify(body)
        gl = f'<div class="gloss"><h2 class="gh">{self.T["gloss"]}</h2><table><tr><th>日本語</th>' + ''.join(f'<th lang="{c}">{n}</th>' for c, n in LANGS) + '</tr>' + ''.join(
            f'<tr><td class="ja">{rubify(j)}</td>' + ''.join(f'<td lang="{c}">{w}</td>' for (c, _), w in zip(LANGS, ws)) + '</tr>' for j, ws in terms) + '</table></div>'
        hl = 'en' if self.lang == 'en' else 'ja'
        return f'<!DOCTYPE html><html lang="{hl}"><head><meta charset="utf-8"><style>{CSS}</style></head><body class="L-{self.lang} {"keymode" if self.key else ""}">{body}{"" if self.key else gl}</body></html>'


def render(mod, V, lang='both', key=False):
    P = Paper(mod.TEXT, lang, key)
    return P.page(V['label'], mod.body(P, V), mod.TERMS)


# ---------- small drawings shared by chapters ----------
def ncdf(z):
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))
