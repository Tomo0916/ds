"""第1章 テスト：データを見る（データの見方・分布・代表値・散らばり）。"""
import math, random, zlib, statistics as st
from common import ROWS, DAYS, m, f1, KANA
from texts import TEXT
from glossary import TERMS
N = 1
JP = {'office': 'オフィス街', 'park': '公園', 'campus': '大学', 'weekday': '平日', 'weekend': '週末'}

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
    def ok(g1, g2):
        a = grp(*g1); ca = {}
        for v in a: k = math.floor(v / 5) * 5; ca[k] = ca.get(k, 0) + 1
        top = sorted(ca.values())[-2:]; loss = sum(v < 0 for v in a)
        return top[1] - top[0] >= 3 and 0 < loss < len(a)
    valid = [(p, q) for p0, q0 in pairs for p, q in ((p0, q0), (q0, p0)) if ok(p, q)]
    g1, g2 = valid[zlib.crc32(('g' + label).encode()) % len(valid)]
    a, b = grp(*g1), grp(*g2)
    ca = {}
    for v in a: k = math.floor(v / 5) * 5; ca[k] = ca.get(k, 0) + 1
    loss = sum(v < 0 for v in a)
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
def hist_svg(v, lo, hi, ymax, titles, axis, ydays):
    ex = 22 * (len(titles) - 1)
    TP = 26 + ex
    W, H, L, B = 330, 210 + ex, 34, 34
    sx = lambda x: L + (x - lo) / (hi - lo) * (W - L - 8)
    sy = lambda c: H - B - c / ymax * (H - B - TP)
    cnt = {}
    for x in v: k = math.floor(x / 5) * 5; cnt[k] = cnt.get(k, 0) + 1
    step = 5 if ymax > 20 else 2
    s = [f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" class="hg">']
    for i, t in enumerate(titles):
        s.append(f'<text x="{L}" y="{13 + 13 * i}" class="{"ht" if i == 0 else "ht2"}">{t}</text>')
    for c in range(0, ymax + 1):
        s.append(f'<line x1="{L}" x2="{W - 8}" y1="{sy(c):.1f}" y2="{sy(c):.1f}" class="gl2"/>')
    for c in range(0, ymax + 1, step):
        s.append(f'<line x1="{L}" x2="{W - 8}" y1="{sy(c):.1f}" y2="{sy(c):.1f}" class="gl"/><text x="{L - 5}" y="{sy(c) + 3.5:.1f}" class="yt">{c}</text>')
    for k, c in cnt.items():
        s.append(f'<rect x="{sx(k):.1f}" y="{sy(c):.1f}" width="{sx(k + 5) - sx(k):.1f}" height="{sy(0) - sy(c):.1f}" class="bar"/>')
    for t in range(lo, hi + 1, 10):
        s.append(f'<line x1="{sx(t):.1f}" x2="{sx(t):.1f}" y1="{sy(0):.1f}" y2="{sy(0) + 4:.1f}" class="ax"/><text x="{sx(t):.1f}" y="{sy(0) + 15:.1f}" class="xt">{m(t)}</text>')
    s.append(f'<line x1="{sx(0):.1f}" x2="{sx(0):.1f}" y1="{TP - 4}" y2="{sy(0):.1f}" class="zero"/>')
    s.append(f'<line x1="{L}" x2="{W - 8}" y1="{sy(0):.1f}" y2="{sy(0):.1f}" class="ax"/><text x="{W - 8}" y="{H - 3}" class="xl">{axis}</text>')
    s.append(f'<text x="2" y="{TP - 8}" class="yl">{ydays}</text></svg>')
    return ''.join(s)

def body(P, V):
    lang = P.lang
    J, E = P.J, P.E
    g1, g2 = V['g']; Q2 = V['q2']; Q3 = V['q3']; Q4 = V['q4']; Q5 = V['q5']; x = V['x']
    lo = min(math.floor(min(g1[1] + g2[1]) / 10) * 10, -10); hi = math.ceil(max(g1[1] + g2[1]) / 10) * 10
    cnt = lambda v: max(sum(1 for y in v if math.floor(y / 5) == math.floor(t / 5)) for t in v)
    ymax = max(cnt(g1[1]), cnt(g2[1])); ymax = int(math.ceil((ymax + 1) / 5) * 5)
    def gtitles(n, g):
        f = lambda D: D['g'].format(n=n, place=D[g[0][0]], day=D[g[0][1]], d=len(g[1]))
        return [f(J)] if lang == 'easy' else [f(E)] if lang == 'en' else [f(J), f(E)]
    q, sq, intro, box, opts, A, lab = P.q, P.sq, P.intro, P.box, P.opts, P.A, P.lab
    h = []

    # Q1
    t = '<table class="data noruby"><tr>' + ''.join(f'<th>{c}</th>' for c in V['t1cols']) + '</tr>' + ''.join(
        '<tr>' + ''.join(f'<td>{r[c]}</td>' for c in V['t1cols']) + '</tr>' for r in V['t1']) + f'<tr><td colspan="9" class="more">{P.tx("more", False)}</td></tr></table>'
    h.append(q(1, 15, 'q1t') + intro('q1i') + t)
    h.append(sq('q11', 3) + opts('q11o') + box(9, 'ans') + A('イ（同じ day が商品の数だけ出てくる）'))
    h.append(sq('q12', 2, _each=True) + '<table class="fill"><tr>' + ''.join(f'<th class="noruby">{c}</th>' for c, _ in V['q1cols']) + '</tr><tr>' + ''.join(f'<td>{A(k)}</td>' for _, k in V['q1cols']) + '</tr></table>')
    h.append(sq('q13', 4) + '<p class="ch noruby">' + '　　'.join(f'{KANA[i]}　{c}' for i, c in enumerate(['sold', 'weather', 'forecast_pop'])) + '</p>'
             + box(16, 'reason') + A('ウ（2点）。理由：売れた数や実際の天気は、その日にならないとわからない。予報は前の日にわかる（2点）。'))

    # Q2
    h.append('<div class="brk"></div>' + q(2, 20, 'q2t') + intro('q2i') +
             f'<div class="hrow">{hist_svg(g1[1], lo, hi, ymax, gtitles(1, g1), P.plain("axis"), P.plain("ydays"))}{hist_svg(g2[1], lo, hi, ymax, gtitles(2, g2), P.plain("axis"), P.plain("ydays"))}</div>')
    en_mode = 'from ' + Q2['mode'].replace('以上', ' to less than ').replace('未満', '')
    h.append(sq('q21', 5) + box(9, 'ans') + A(f'{Q2["mode"]}（英語：{en_mode}）'))
    h.append(sq('q22', 5) + box(9, 'days') + A(f'{Q2["loss"]}日（0より左の棒の高さを合計する）'))
    h.append(sq('q23', 5) + box(9, 'group') + A(f'グループ{Q2["meanBig"]}（平均：1は{f1(Q2["stats"][0][0])}、2は{f1(Q2["stats"][1][0])}千円）'))
    h.append(sq('q24', 5) + box(16, 'reason') + A(f'グループ{Q2["sdBig"]}（3点）。棒が横に広い範囲に広がっている（2点）。参考：標準偏差は1が{f1(Q2["stats"][0][1])}、2が{f1(Q2["stats"][1][1])}'))

    # Q3
    sep = ', ' if lang == 'en' else '、'
    h.append('<div class="brk"></div>' + q(3, 25, 'q3t') + intro('q3i') + f'<p class="nums">{sep.join(m(v) for v in x)}</p>')
    h.append(sq('q31', 8) + box(30, 'work') + A(f'式：({" + ".join(m(v) for v in x)}) ÷ 5 = {Q3["sum"]} ÷ 5（3点）　答え：{Q3["mean"]}千円（5点）'))
    h.append(sq('q32', 7) + box(24, 'order') + A(f'並べる：{"、".join(m(v) for v in Q3["sorted"])}（3点）　答え：{Q3["median"]}千円（4点）'))
    h.append(sq('q33', 3, _each=True, M=Q3['M'], rep=Q3['rep']) + box(24, 'meanmed') + A(f'平均 {Q3["mean2"]}千円、中央値 {Q3["median2"]}千円（変わらない）'))
    h.append(sq('q34', 4) + box(9, 'ans') + A('中央値（median）'))

    # Q4
    rows = ''.join(f'<tr><td>{m(v)}</td><td>{A(m(d))}</td><td>{A(m(d2))}</td></tr>' for v, d, d2 in zip(x, Q4['dev'], Q4['dev2']))
    th = P.labs('th')
    h.append('<div class="brk"></div>' + q(4, 25, 'q4t') + intro('q4i') +
             f'<table class="fill dv"><tr>{"".join(f"<th>{th[i]}</th>" for i in range(3))}</tr>{rows}<tr class="tot"><td>{lab("total")}</td><td>{A("0")}</td><td>{A(Q4["ss"])}</td></tr></table>'
             f'<p class="sm">{P.T["q4pts"]}</p>')
    h.append(sq('q41', 6) + box(14, 'work') + A(f'式：{Q4["ss"]} ÷ 5（3点）　答え：{f1(Q4["var"])}（3点）'))
    h.append(sq('q42', 6) + box(12, 'work') + A(f'√{f1(Q4["var"])} ≒ {f1(Q4["sd"])}千円（6点）。(1)が違っていても、その答えの√を正しく出せていれば3点'))

    # Q5
    other = 'B' if Q5['stable'] == 'A' else 'A'
    tdA = ''.join(f'<td>{m(v)}</td>' for v in Q5['A']); tdB = ''.join(f'<td>{m(v)}</td>' for v in Q5['B'])
    h.append('<div class="q5">' + q(5, 15, 'q5t') + intro('q5i', mean=Q5['mean']) +
             f'<table class="fill"><tr><th>{lab("A")}</th>{tdA}</tr><tr><th>{lab("B")}</th>{tdB}</tr></table>')
    h.append(sq('q51', 5) + box(9, 'shop') + A(f'店{other}'))
    h.append(sq('q52', 10) + box(30, 'shopreason') + A(
        f"店{Q5['stable']}（4点）。理由の例：平均は同じだが、店{Q5['stable']}の方が標準偏差が小さく、利益が平均の近くに集まっていて、大きな赤字になりにくいから（6点）。<br>"
        "採点：「標準偏差が小さい」があれば3点、「ばらつき・散らばりが小さい／平均の近くに集まる」の意味があれば3点。"
        "英語の答えも同じ基準（the standard deviation is smaller / the profits are close to the mean）。言葉の誤りは減点しない。") + '</div>')
    return h
