"""第1章 確認テスト（紙）の問題用紙と解答・採点基準を PDF で作る。

使い方:  python3 tools/stats/test/make_test.py A B      → A版・B版
        python3 tools/stats/test/make_test.py 2027前期  → ラベルごとに別の数字の版ができる（同じラベルなら毎回同じ）
出力:    tools/stats/test/out/第1章テスト_<ラベル>_問題.pdf, …_解答.pdf
データはサイトと同じキッチンカーの過去データ（sim/kitchencar/model.js）を使う。
"""
import sys, os, json, math, random, zlib, subprocess, statistics as st
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(HERE.parent)); sys.path.insert(0, str(HERE))
from ruby import rubify
from glossary import LANGS, TERMS
from playwright.sync_api import sync_playwright

# ---------- data (same as the website) ----------
JS = """global.window=global; require(process.argv[1]); const r=KC.pastRows(); const d={};
for(const x of r){const k=x[0]; d[k]=d[k]||{day:k,wd:x[2],loc:x[3],rev:0,fc:0,rent:x[17]}; d[k].rev+=x[15]; d[k].fc+=x[16];}
console.log(JSON.stringify({rows:r, days:Object.values(d).map(o=>({...o,profit:(o.rev-o.fc-o.rent)/1000}))}));"""
DATA = json.loads(subprocess.run(['node', '-e', JS, str(ROOT / 'sim/kitchencar/model.js')], capture_output=True, text=True, check=True).stdout)
COLS = ['day','month','weekday','location','forecast_weather','forecast_temp','weather','temp','event','item','price','prepared','sold','sold_out','waste','revenue','food_cost','rent','reputation','memo','forecast_pop']
ROWS = [dict(zip(COLS, r)) for r in DATA['rows']]
DAYS = DATA['days']
JP = {'office': 'オフィス街', 'park': '公園', 'campus': '大学', 'weekday': '平日', 'weekend': '週末'}

def m(x):  # minus sign
    return str(x).replace('-', '−')
def f1(x):
    return m(f'{x:.1f}')

# ---------- one version ----------
def make(label):
    R = random.Random(zlib.crc32(label.encode()))
    V = {'label': label}

    # Q1 table: 5 rows (1 row = 1 day × 1 item)
    start = R.randrange(0, len(ROWS) // 3 - 3) * 3
    V['t1'] = ROWS[start:start + 5]
    V['t1cols'] = ['day', 'weekday', 'location', 'forecast_pop', 'weather', 'temp', 'item', 'price', 'sold']
    qual, quant = ['weekday', 'location', 'weather', 'item'], ['temp', 'price', 'sold']
    cs = R.sample(qual, 2) + R.sample(quant, 2); R.shuffle(cs)
    V['q1cols'] = [(c, '質的変数' if c in qual else '量的変数') for c in cs]

    # Q2 histograms: two groups with clearly different mean and spread
    pairs = [(('office', 'weekday'), ('park', 'weekend')), (('campus', 'weekday'), ('campus', 'weekend')),
             (('park', 'weekday'), ('park', 'weekend')), (('office', 'weekday'), ('office', 'weekend'))]
    def grp(loc, t): return [d['profit'] for d in DAYS if d['loc'] == loc and ((d['wd'] in ('Sat', 'Sun')) == (t == 'weekend'))]
    for _ in range(50):
        g1, g2 = R.choice(pairs)
        if R.random() < .5: g1, g2 = g2, g1
        a, b = grp(*g1), grp(*g2)
        bins = lambda v: {math.floor(x / 5) * 5: 0 for x in v}
        ca = {}
        for x in a: k = math.floor(x / 5) * 5; ca[k] = ca.get(k, 0) + 1
        top = sorted(ca.values())[-2:]
        loss = sum(x < 0 for x in a)
        if top[1] - top[0] >= 3 and 0 < loss < len(a): break
    V['g'] = [(g1, a), (g2, b)]
    mode = max(ca, key=ca.get)
    V['q2'] = {'mode': f'{m(mode)}以上{m(mode + 5)}未満', 'loss': loss,
               'meanBig': 1 if st.mean(a) > st.mean(b) else 2, 'sdBig': 1 if st.pstdev(a) > st.pstdev(b) else 2,
               'stats': [(st.mean(a), st.pstdev(a), len(a)), (st.mean(b), st.pstdev(b), len(b))]}

    # Q3/Q4: five numbers with an integer mean
    while True:
        x = [R.randint(0, 25) for _ in range(4)] + [R.randint(32, 45)]
        s = sum(x); xs = sorted(x)
        if s % 5 or len(set(x)) < 4 or xs[2] == s // 5 or xs[3] == xs[4]: continue
        R.shuffle(x); break
    mu = s // 5; M = max(x)
    rep = next(r for r in range(95, 106) if (s - M + r) % 5 == 0)
    x2 = sorted(x); x2[-1] = rep
    dev = [v - mu for v in x]; var = sum(d * d for d in dev) / 5
    V['x'] = x
    V['q3'] = {'sum': s, 'mean': mu, 'sorted': sorted(x), 'median': sorted(x)[2], 'M': M, 'rep': rep,
               'mean2': sum(x2) // 5, 'median2': x2[2]}
    V['q4'] = {'dev': dev, 'dev2': [d * d for d in dev], 'ss': sum(d * d for d in dev), 'var': var, 'sd': math.sqrt(var)}

    # Q5: same mean, different spread
    mm = R.randint(10, 20)
    tight = [mm + d for d in R.sample([-2, -1, 0, 1, 2], 5)]
    wide = R.choice([[-20, 15, -5, 18, -8], [-15, 20, -10, 17, -12], [22, -18, 6, -14, 4]])
    wide = [mm + d for d in R.sample(wide, 5)]
    if R.random() < .5: V['q5'] = {'A': tight, 'B': wide, 'stable': 'A', 'mean': mm}
    else: V['q5'] = {'A': wide, 'B': tight, 'stable': 'B', 'mean': mm}
    return V

# ---------- drawing ----------
def hist_svg(v, lo, hi, ymax, title):
    W, H, L, B, T = 330, 210, 34, 34, 26
    sx = lambda x: L + (x - lo) / (hi - lo) * (W - L - 8)
    sy = lambda c: H - B - c / ymax * (H - B - T)
    cnt = {}
    for x in v: k = math.floor(x / 5) * 5; cnt[k] = cnt.get(k, 0) + 1
    step = 5 if ymax > 20 else 2
    s = [f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" class="hg">',
         f'<text x="{L}" y="15" class="ht">{title}</text>']
    for c in range(0, ymax + 1):
        s.append(f'<line x1="{L}" x2="{W - 8}" y1="{sy(c):.1f}" y2="{sy(c):.1f}" class="gl2"/>')
    for c in range(0, ymax + 1, step):
        s.append(f'<line x1="{L}" x2="{W - 8}" y1="{sy(c):.1f}" y2="{sy(c):.1f}" class="gl"/><text x="{L - 5}" y="{sy(c) + 3.5:.1f}" class="yt">{c}</text>')
    for k, c in cnt.items():
        s.append(f'<rect x="{sx(k):.1f}" y="{sy(c):.1f}" width="{sx(k + 5) - sx(k):.1f}" height="{sy(0) - sy(c):.1f}" class="bar"/>')
    for t in range(lo, hi + 1, 10):
        s.append(f'<line x1="{sx(t):.1f}" x2="{sx(t):.1f}" y1="{sy(0):.1f}" y2="{sy(0) + 4:.1f}" class="ax"/><text x="{sx(t):.1f}" y="{sy(0) + 15:.1f}" class="xt">{m(t)}</text>')
    s.append(f'<line x1="{sx(0):.1f}" x2="{sx(0):.1f}" y1="{T - 4}" y2="{sy(0):.1f}" class="zero"/>')
    s.append(f'<line x1="{L}" x2="{W - 8}" y1="{sy(0):.1f}" y2="{sy(0):.1f}" class="ax"/><text x="{W - 8}" y="{H - 3}" class="xl">利益（千円）</text>')
    s.append(f'<text x="4" y="{T - 8}" class="xl" text-anchor="start">日数</text></svg>')
    return ''.join(s)

# ---------- HTML ----------
CSS = (HERE / 'test.css').read_text().replace('FONTDIR', (HERE / 'fonts').as_uri())

def head(V, kind):
    return f'''<div class="hd"><div><div class="ttl">キッチンカーで学ぶ統計学　第1章 確認テスト（{V["label"]}）{kind}</div>
      <div class="sub">時間 45分 ／ 電卓を使ってよい ／ 答えは数字と言葉で書く。計算の問題は、途中の式も書くこと。</div></div>
      <table class="name"><tr><th>学籍番号</th><td></td><th>名前</th><td class="w"></td><th>点数</th><td>　　 ／100</td></tr></table></div>'''

def q(no, pt, text):
    return f'<h2><span class="no">{no}</span><span>{text}</span><span class="pt">{pt}点</span></h2>'

def box(h=14, label=''):
    return f'<div class="ans" style="height:{h}mm"><span>{label}</span></div>'

def paper(V, key=False):
    A = lambda s: f'<span class="key noruby">{s}</span>' if key else ''
    g1, g2 = V['g']; Q2 = V['q2']; Q3 = V['q3']; Q4 = V['q4']; Q5 = V['q5']; x = V['x']
    lo = min(math.floor(min(g1[1] + g2[1]) / 10) * 10, -10); hi = math.ceil(max(g1[1] + g2[1]) / 10) * 10
    cnt = lambda v: max(sum(1 for y in v if math.floor(y / 5) == math.floor(t / 5)) for t in v)
    ymax = max(cnt(g1[1]), cnt(g2[1])); ymax = int(math.ceil((ymax + 1) / 5) * 5)
    gname = lambda g: f'{JP[g[0]]}・{JP[g[1]]}'
    h = [head(V, '解答・採点基準' if key else '問題用紙')]

    # Q1
    t = '<table class="data"><tr>' + ''.join(f'<th>{c}</th>' for c in V['t1cols']) + '</tr>' + ''.join(
        '<tr>' + ''.join(f'<td>{r[c]}</td>' for c in V['t1cols']) + '</tr>' for r in V['t1']) + '<tr><td colspan="9" class="more">…（全部で1095行）</td></tr></table>'
    h.append(q(1, 15, 'データの見方') + '<p>次の表は、キッチンカーの記録の一部です。<span class="noruby">forecast_pop</span> は前の日の夕方に出る予報の降水確率（%）、<span class="noruby">weather</span> と <span class="noruby">temp</span> はその日の実際の天気と気温です。</p>' + t)
    h.append(f'<p class="sq">(1) この表の1行は、何の記録ですか。ア〜ウから1つ選びなさい。<span class="pt2">3点</span></p><p class="ch">ア　1日の記録　　イ　1日 × 1商品の記録　　ウ　1つの商品の1年分の記録</p>{box(9, "答え")}{A("イ（同じ day が商品の数だけ出てくる）")}')
    h.append('<p class="sq">(2) 次の列は「質的変数」と「量的変数」のどちらですか。<span class="pt2">各2点</span></p><table class="fill"><tr>' + ''.join(f'<th class="noruby">{c}</th>' for c, _ in V['q1cols']) + '</tr><tr>' + ''.join(f'<td>{A(k)}</td>' for _, k in V['q1cols']) + '</tr></table>')
    h.append(f'<p class="sq">(3)「明日、カレーを何個仕込むか」を前の日の夜に決めます。判断に使える列はどれですか。1つ選び、理由も書きなさい。<span class="pt2">4点</span></p><p class="ch">ア　<span class="noruby">sold</span>　　イ　<span class="noruby">weather</span>　　ウ　<span class="noruby">forecast_pop</span></p>{box(16, "答えと理由")}{A("ウ（2点）。理由：売れた数や実際の天気は、その日にならないとわからない。予報は前の日にわかる（2点）。")}')

    # Q2
    h.append('<div class="brk"></div>' + q(2, 20, '分布を読む') + f'<p>次の2つのヒストグラムは、1日の利益（千円）を、場所と曜日で分けて表したものです。階級の幅は5千円です（たとえば「0以上5未満」）。</p>'
             f'<div class="hrow">{hist_svg(g1[1], lo, hi, ymax, f"グループ1：{gname(g1[0])}（{len(g1[1])}日）")}{hist_svg(g2[1], lo, hi, ymax, f"グループ2：{gname(g2[0])}（{len(g2[1])}日）")}</div>')
    h.append(f'<p class="sq">(1) グループ1で、いちばん日数が多い階級はどこですか。「〇以上〇未満」の形で書きなさい。<span class="pt2">5点</span></p>{box(9, "答え")}{A(Q2["mode"])}')
    h.append(f'<p class="sq">(2) グループ1で、赤字（利益が0より小さい）の日は何日ありますか。<span class="pt2">5点</span></p>{box(9, "答え　　　　　　日")}{A(f"{Q2["loss"]}日（0より左の棒の高さを合計する）")}')
    h.append(f'<p class="sq">(3) 平均の利益が大きいのは、グループ1とグループ2のどちらだと考えられますか。<span class="pt2">5点</span></p>{box(9, "答え　グループ")}{A(f"グループ{Q2["meanBig"]}（平均：1は{f1(Q2["stats"][0][0])}、2は{f1(Q2["stats"][1][0])}千円）")}')
    h.append(f'<p class="sq">(4) 利益の散らばりが大きいのは、どちらですか。グラフのどこを見て判断したかも書きなさい。<span class="pt2">5点</span></p>{box(16, "答えと理由")}{A(f"グループ{Q2["sdBig"]}（3点）。棒が横に広い範囲に広がっている（2点）。参考：標準偏差は1が{f1(Q2["stats"][0][1])}、2が{f1(Q2["stats"][1][1])}")}')

    # Q3
    xs = '、'.join(m(v) for v in x)
    h.append('<div class="brk"></div>' + q(3, 25, '代表値（手で計算する）') + f'<p>ある店の5日間の利益（千円）は、次のとおりでした。</p><p class="nums">{xs}</p>')
    h.append(f'<p class="sq">(1) 平均を求めなさい。<span class="pt2">8点</span></p>{box(30, "式")}{A(f"式：({" + ".join(m(v) for v in x)}) ÷ 5 = {Q3["sum"]} ÷ 5（3点）　答え：{Q3["mean"]}千円（5点）")}')
    h.append(f'<p class="sq">(2) 中央値を求めなさい。<span class="pt2">7点</span></p>{box(24, "小さい順に並べる")}{A(f"並べる：{"、".join(m(v) for v in Q3["sorted"])}（3点）　答え：{Q3["median"]}千円（4点）")}')
    h.append(f'<p class="sq">(3) いちばん大きい値 {Q3["M"]} を、まちがえて {Q3["rep"]} と記録してしまいました。このとき、平均と中央値はそれぞれいくつになりますか。<span class="pt2">各3点</span></p>{box(24, "平均　　　　　　　中央値")}{A(f"平均 {Q3["mean2"]}千円、中央値 {Q3["median2"]}千円（変わらない）")}')
    h.append(f'<p class="sq">(4) (3)の結果から、外れ値の影響を受けにくいのは、平均と中央値のどちらだとわかりますか。<span class="pt2">4点</span></p>{box(9, "答え")}{A("中央値")}')

    # Q4
    rows = ''.join(f'<tr><td>{m(v)}</td><td>{A(m(d))}</td><td>{A(m(d2))}</td></tr>' for v, d, d2 in zip(x, Q4['dev'], Q4['dev2']))
    h.append('<div class="brk"></div>' + q(4, 25, '散らばり（手で計算する）') + '<p>問題3と同じ5つの数（まちがえる前の値）を使います。表をうめて、分散と標準偏差を求めなさい。</p>'
             f'<table class="fill dv"><tr><th>値</th><th>偏差（値 − 平均）</th><th>偏差の2乗</th></tr>{rows}<tr class="tot"><td>合計</td><td>{A("0")}</td><td>{A(Q4["ss"])}</td></tr></table>'
             f'<p class="sm">配点：偏差 各1点、偏差の合計 3点、偏差の2乗 各1点</p>')
    h.append(f'<p class="sq">(1) 分散を求めなさい（偏差の2乗の平均）。<span class="pt2">6点</span></p>{box(14, "式")}{A(f"式：{Q4["ss"]} ÷ 5（3点）　答え：{f1(Q4["var"])}（3点）")}')
    h.append(f'<p class="sq">(2) 標準偏差を、小数第1位まで求めなさい。<span class="pt2">6点</span></p>{box(12, "式")}{A(f"√{f1(Q4["var"])} ≒ {f1(Q4["sd"])}千円（6点）。(1)が違っていても、その答えの√を正しく出せていれば3点")}')

    # Q5
    h.append('<div class="q5">' + q(5, 15, '判断して説明する') + f'<p>店Aと店Bの5日間の利益（千円）です。どちらも平均は{Q5["mean"]}千円です。</p>'
             f'<table class="fill"><tr><th>店A</th>{"".join(f"<td>{m(v)}</td>" for v in Q5["A"])}</tr><tr><th>店B</th>{"".join(f"<td>{m(v)}</td>" for v in Q5["B"])}</tr></table>')
    other = 'B' if Q5['stable'] == 'A' else 'A'
    h.append(f'<p class="sq">(1) 標準偏差が大きいのは、店Aと店Bのどちらですか。計算しなくてよいです。<span class="pt2">5点</span></p>{box(9, "答え　店")}{A(f"店{other}")}')
    h.append(f'<p class="sq">(2) あなたは、毎日なるべく安定して利益を出したいと考えています。店Aと店Bのどちらを選びますか。理由を「標準偏差」という言葉を使って、1〜2文で書きなさい。<span class="pt2">10点</span></p>{box(30, "答え　店　　　　　理由")}'
             + A(f"店{Q5['stable']}（4点）。理由の例：平均は同じだが、店{Q5['stable']}の方が標準偏差が小さく、利益が平均の近くに集まっていて、大きな赤字になりにくいから（6点）。<br>採点：「標準偏差が小さい」があれば3点、「ばらつき・散らばりが小さい／平均の近くに集まる」の意味があれば3点。日本語の誤りは減点しない。") + '</div>')

    body = rubify('\n'.join(h))
    gl = '<div class="gloss"><h2 class="gh">用語対訳　Glossary</h2><table><tr><th>日本語</th>' + ''.join(f'<th lang="{c}">{n}</th>' for c, n in LANGS) + '</tr>' + ''.join(
        f'<tr><td class="ja">{rubify(j)}</td>' + ''.join(f'<td lang="{c}">{w}</td>' for (c, _), w in zip(LANGS, ws)) + '</tr>' for j, ws in TERMS) + '</table></div>'
    return f'<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>{CSS}</style></head><body class="{"keymode" if key else ""}">{body}{"" if key else gl}</body></html>'

def main(labels):
    out = HERE / 'out'; out.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        for lab in labels:
            V = make(lab)
            for key, suf in [(False, '問題'), (True, '解答')]:
                pg.set_content(paper(V, key)); pg.wait_for_timeout(300)
                f = out / f'第1章テスト_{lab}_{suf}.pdf'
                pg.pdf(path=str(f), prefer_css_page_size=True, print_background=True,
                       display_header_footer=True, header_template='<span></span>',
                       footer_template=f'<div style="font-size:8px;width:100%;text-align:center;color:#666">第1章 確認テスト（{lab}）{suf}　<span class="pageNumber"></span> / <span class="totalPages"></span></div>')
                print(f)
        b.close()

if __name__ == '__main__':
    main(sys.argv[1:] or ['A', 'B'])
