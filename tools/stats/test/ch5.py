"""第5章 テスト：相関と回帰（散布図・相関係数・回帰直線・予測・外挿・相関と因果）。"""
import math, random, zlib
from common import ROWS, m, f1, fd, num
N = 5

TEXT = {
'easy': {
 'title': 'キッチンカーで学ぶ統計学　第5章 テスト（{label}）',
 'q1t': '散布図と相関係数',
 'q1i': '下の3つの散布図は、これまでの記録から、オフィス街の{nd}日の「気温」と、3つの商品の「売れた数」を表したものです。',
 'xax': '気温（℃）', 'yax': '売れた数',
 'q11': '(1) 散布図A・B・Cの相関係数 r に近いものを、ア〜ウから1つずつ選んでください。',
 'abc': 'A　　　　　　　B　　　　　　　C',
 'q12': '(2) 散布図Aのような関係を、何の相関といいますか。',
 'q2t': '相関係数（手で計算する）',
 'q2i': '5日間の気温 x（℃）と、{item}の売れた数 y（{unit}）です。表をうめて、相関係数 r を計算します。',
 'th': ['x', 'y', 'x − x̄', 'y − ȳ', '(x − x̄)²', '(y − ȳ)²', '(x − x̄)(y − ȳ)'],
 'q21': '(1) x の平均 x̄ と、y の平均 ȳ を求めてください。',
 'xy': 'x̄ ＝　　　　　　　ȳ ＝',
 'q22': '(2) 表をうめてください。',
 'q2pts': '配点：5つの列（x − x̄ から右）が1列すべて正しければ2点、「合計」の行が正しければ2点',
 'q23': '(3) 相関係数 r を求めてください。小数第2位まで書いてください。',
 'rf': 'r ＝ {(x − x̄)(y − ȳ) の合計} ÷ √{(x − x̄)² の合計 × (y − ȳ)² の合計}',
 'q24': '(4) (3)の r から、気温と{item}の売れた数には、どんな関係があると言えますか。',
 'q3t': '回帰直線と予測',
 'q3i': '問題2のデータで、回帰直線 y ＝ a ＋ b × x を求めます。',
 'bf': '傾き b ＝ {(x − x̄)(y − ȳ) の合計} ÷ {(x − x̄)² の合計}　　切片 a ＝ ȳ − b × x̄',
 'q31': '(1) 傾き b を求めてください。',
 'q32': '(2) 切片 a を求めてください。',
 'q33': '(3) 気温が {xp}℃ の日に、{item}は何{unit}売れると予測できますか。',
 'q34': '(4) (1)の傾き b は、どんな意味ですか。「気温が1℃上がると」で始まる文で書いてください。',
 'q35': '(5) 気温が {xo}℃ の日を、この式で予測してもいいですか。理由も書いてください。',
 'q4t': '相関と因果',
 'q4i': 'これまでの記録では、「値段が高い日ほど、売れた数が多い」という正の相関がありました。くわしく調べると、イベントがある日は、お客さんが多いので、値段を高くしていました。店長は「値段を上げれば、もっと売れる」と言いました。',
 'q41': '(1) 店長の考えは正しいですか。「第3の変数」という言葉を使って、理由も書いてください。',
 'q42': '(2) 値段と売れた数の本当の関係を調べるには、どうしたらよいですか。1つ選んでください。',
 'q42o': ['イベントがない日だけで、値段と売れた数をくらべる', 'データの数を半分にしてから、相関係数を計算する', 'イベントがある日だけ、値段を2倍にしてみる'],
 'q43': '(3) 「相関がある」ことと「因果関係がある（一方が原因で、もう一方が結果）」ことのちがいを、1〜2文で説明してください。',
 'lem': 'レモネード', 'cur': 'カレー', 'cup': '杯', 'plate': '皿',
},
'en': {
 'title': 'Statistics with a Kitchen Car — Chapter 5 Test ({label})',
 'q1t': 'Scatter plots and correlation coefficients',
 'q1i': 'The three scatter plots below come from past records. They show the “temperature” and the “number sold” of three products on {nd} days in the office district.',
 'xax': 'Temperature (°C)', 'yax': 'Number sold',
 'q11': '(1) For scatter plots A, B and C, choose the closest correlation coefficient r from ア–ウ (one each).',
 'abc': '',
 'q12': '(2) What do we call the kind of correlation in scatter plot A?',
 'q2t': 'Correlation coefficient (calculate by hand)',
 'q2i': 'The temperature x (°C) and the number of {item_en} sold y ({unit_en}) on 5 days. Fill in the table and calculate the correlation coefficient r.',
 'th': ['', '', '', '', '', '', ''],
 'q21': '(1) Find the mean of x, x̄, and the mean of y, ȳ.',
 'xy': '',
 'q22': '(2) Fill in the table.',
 'q2pts': 'Points: 2 for each of the five columns from x − x̄ that is fully correct, 2 for a correct “Total” row',
 'q23': '(3) Find the correlation coefficient r to 2 decimal places.',
 'rf': 'r = {total of (x − x̄)(y − ȳ)} ÷ √{total of (x − x̄)² × total of (y − ȳ)²}',
 'q24': '(4) From r in (3), what kind of relationship is there between the temperature and the number of {item_en} sold?',
 'q3t': 'Regression line and prediction',
 'q3i': 'Using the data in Question 2, we find the regression line y = a + b × x.',
 'bf': 'Slope b = {total of (x − x̄)(y − ȳ)} ÷ {total of (x − x̄)²}　　Intercept a = ȳ − b × x̄',
 'q31': '(1) Find the slope b.',
 'q32': '(2) Find the intercept a.',
 'q33': '(3) On a day of {xp} °C, how many {item_en} can we predict will be sold?',
 'q34': '(4) What does the slope b in (1) mean? Write a sentence that starts with “When the temperature goes up by 1 °C, …”.',
 'q35': '(5) Is it OK to use this line to predict a day of {xo} °C? Give your reason.',
 'q4t': 'Correlation and causation',
 'q4i': 'In past records there was a positive correlation: “the higher the price, the more were sold.” A closer look showed that on event days there were many customers, so the price was set higher. The manager said: “If we raise the price, we will sell more.”',
 'q41': '(1) Is the manager right? Use the words “third variable” and give your reason.',
 'q42': '(2) How can we find the real relationship between price and number sold? Choose one.',
 'q42o': ['Compare price and number sold using only days without an event', 'Use only half of the data and then calculate the correlation coefficient', 'Double the price only on event days'],
 'q43': '(3) Explain the difference between “there is a correlation” and “there is a causal relationship (one is the cause and the other is the result)” in 1–2 sentences.',
 'lem': 'lemonade', 'cur': 'curry', 'cup': 'cups', 'plate': 'plates',
},
}

TERMS = [
 ('散布図', ['Scatter plot', '散点图', 'Biểu đồ phân tán', 'Diagram pencar', 'Nuage de points', 'छरित चित्र', 'বিক্ষেপ চিত্র', 'විසිරුම් රූපය', 'Scatter plot']),
 ('相関', ['Correlation', '相关', 'Tương quan', 'Korelasi', 'Corrélation', 'सहसम्बन्ध', 'সহসম্পর্ক', 'සහසම්බන්ධතාව', 'ဆက်စပ်မှု']),
 ('正の相関', ['Positive correlation', '正相关', 'Tương quan dương', 'Korelasi positif', 'Corrélation positive', 'धनात्मक सहसम्बन्ध', 'ধনাত্মক সহসম্পর্ক', 'ධන සහසම්බන්ධතාව', 'အပေါင်း ဆက်စပ်မှု']),
 ('負の相関', ['Negative correlation', '负相关', 'Tương quan âm', 'Korelasi negatif', 'Corrélation négative', 'ऋणात्मक सहसम्बन्ध', 'ঋণাত্মক সহসম্পর্ক', 'ඍණ සහසම්බන්ධතාව', 'အနုတ် ဆက်စပ်မှု']),
 ('相関係数', ['Correlation coefficient', '相关系数', 'Hệ số tương quan', 'Koefisien korelasi', 'Coefficient de corrélation', 'सहसम्बन्ध गुणाङ्क', 'সহসম্পর্ক সহগ', 'සහසම්බන්ධතා සංගුණකය', 'ဆက်စပ်ကိန်း']),
 ('回帰直線', ['Regression line', '回归直线', 'Đường hồi quy', 'Garis regresi', 'Droite de régression', 'प्रतिगमन रेखा', 'নির্ভরণ রেখা', 'ප්‍රතිපායන රේඛාව', 'Regression မျဉ်း']),
 ('傾き', ['Slope', '斜率', 'Hệ số góc', 'Kemiringan', 'Pente', 'ढलान', 'ঢাল', 'බෑවුම', 'လျှောစောက်']),
 ('切片', ['Intercept', '截距', 'Hệ số chặn', 'Intersep', 'Ordonnée à l’origine', 'अन्तःखण्ड', 'ছেদক', 'අන්තඃඛණ්ඩය', 'ဖြတ်ပိုင်း']),
 ('予測', ['Prediction', '预测', 'Dự đoán', 'Prediksi', 'Prévision', 'पूर्वानुमान', 'পূর্বাভাস', 'පුරෝකථනය', 'ခန့်မှန်းချက်']),
 ('第3の変数', ['Third variable', '第三变量', 'Biến thứ ba', 'Variabel ketiga', 'Troisième variable', 'तेस्रो चर', 'তৃতীয় চলক', 'තුන්වන විචල්‍යය', 'တတိယ ကိန်းရှင်']),
 ('因果関係', ['Causal relationship', '因果关系', 'Quan hệ nhân quả', 'Hubungan sebab-akibat', 'Relation de cause à effet', 'कारण–परिणाम सम्बन्ध', 'কার্যকারণ সম্পর্ক', 'හේතු–ඵල සම්බන්ධතාව', 'အကြောင်းနှင့်အကျိုး ဆက်နွယ်မှု']),
]

ITEMS = {'lemonade': 'lem', 'curry': 'cur', 'crepe': None}

def corr(a, b):
    ma, mb = sum(a) / len(a), sum(b) / len(b)
    sab = sum((x - ma) * (y - mb) for x, y in zip(a, b)); saa = sum((x - ma) ** 2 for x in a); sbb = sum((y - mb) ** 2 for y in b)
    return sab / math.sqrt(saa * sbb)

# office-district days: temperature and the number sold of each item (same as lesson 5-1)
OFF = {}
for r in ROWS:
    if r['location'] != 'office': continue
    d = OFF.setdefault(r['day'], {'t': r['temp']})
    d[r['item']] = r['sold']
OFF = [d for d in OFF.values() if all(k in d for k in ('lemonade', 'curry', 'crepe'))]

# ---------- one version ----------
def make(label):
    R = random.Random(zlib.crc32(('ch5' + label).encode()))
    V = {'label': label}

    # Q1: the three real scatter plots in random order
    plots = [(it, [(d['t'], d[it]) for d in OFF], corr([d['t'] for d in OFF], [d[it] for d in OFF])) for it in ('lemonade', 'curry', 'crepe')]
    order = plots[:]; R.shuffle(order)
    V['q1'] = {'plots': order, 'opts': sorted((round(p[2], 2) for p in plots), reverse=True)}

    # Q2/Q3: five days with tidy numbers (exact slope, integer y)
    item = R.choice(['lemonade', 'curry'])
    sign = 1 if item == 'lemonade' else -1
    while True:
        st = R.choice([2, 3, 4, 5]); s0 = R.choice([8, 10, 12, 14, 16])
        b = sign * R.choice([0.8, 1.2, 1.5, 2.0, 2.5])
        if abs(b * st - round(b * st)) > 1e-9: continue
        pat = R.choice([(1, -2, 0, 2, -1), (1, -1, 0, -1, 1), (2, -1, -2, -1, 2), (-1, 2, 0, -2, 1), (0, 1, -2, 1, 0)])
        sc = R.choice([1, 2, 3])
        yb = R.randint(26, 38)
        dx = [(i - 2) * st for i in range(5)]
        dy = [round(b * dx[i]) + sc * pat[i] for i in range(5)]
        y = [yb + v for v in dy]
        sxx = sum(v * v for v in dx); syy = sum(v * v for v in dy); sxy = sum(a * c for a, c in zip(dx, dy))
        r = sxy / math.sqrt(sxx * syy)
        if 0.75 <= abs(r) <= 0.97 and min(y) > 2: break
    x = [s0 + i * st for i in range(5)]
    idx = list(range(5)); R.shuffle(idx)
    a = yb - b * (s0 + 2 * st)
    xp = R.choice([v for v in range(x[0] + 1, x[-1]) if v not in x])
    xo = R.choice([x[-1] + 14, max(0, x[0] - 10)])
    V['q2'] = {'item': item, 'x': [x[i] for i in idx], 'y': [y[i] for i in idx], 'xb': s0 + 2 * st, 'yb': yb,
               'dx': [dx[i] for i in idx], 'dy': [dy[i] for i in idx], 'sxx': sxx, 'syy': syy, 'sxy': sxy, 'r': r,
               'b': b, 'a': a, 'xp': xp, 'yp': a + b * xp, 'xo': xo, 'lo': x[0], 'hi': x[-1]}
    V['nd'] = len(OFF)
    return V

# ---------- drawing ----------
def scatter_svg(pts, title, xl, yl):
    W, H, L, B, TP = 230, 190, 32, 30, 22
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    x0, x1 = math.floor(min(xs) / 5) * 5, math.ceil(max(xs) / 5) * 5
    y1 = math.ceil(max(ys) / 20) * 20
    sx = lambda v: L + (v - x0) / (x1 - x0) * (W - L - 8)
    sy = lambda v: H - B - v / y1 * (H - B - TP)
    s = [f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" class="hg">', f'<text x="{W / 2}" y="14" class="ht" style="text-anchor:middle;font-size:13px">{title}</text>']
    for v in range(0, y1 + 1, 20):
        s.append(f'<line x1="{L}" x2="{W - 8}" y1="{sy(v):.1f}" y2="{sy(v):.1f}" class="gl"/><text x="{L - 4}" y="{sy(v) + 3:.1f}" class="yt">{v}</text>')
    for v in range(x0, x1 + 1, 5):
        s.append(f'<line x1="{sx(v):.1f}" x2="{sx(v):.1f}" y1="{sy(0):.1f}" y2="{sy(0) + 3:.1f}" class="ax"/><text x="{sx(v):.1f}" y="{sy(0) + 13:.1f}" class="xt">{v}</text>')
    s += [f'<circle cx="{sx(a):.1f}" cy="{sy(b):.1f}" r="1.9" class="dot"/>' for a, b in pts]
    s.append(f'<line x1="{L}" x2="{W - 8}" y1="{sy(0):.1f}" y2="{sy(0):.1f}" class="ax"/><line x1="{L}" x2="{L}" y1="{TP - 4}" y2="{sy(0):.1f}" class="ax"/>')
    s.append(f'<text x="{W - 8}" y="{H - 2}" class="xl">{xl}</text><text x="2" y="{TP - 8}" class="yl">{yl}</text></svg>')
    return ''.join(s)

# ---------- question sheet ----------
def body(P, V):
    q, sq, intro, box, opts, optl, A, lab = P.q, P.sq, P.intro, P.box, P.opts, P.optl, P.A, P.lab
    Q1, Q2 = V['q1'], V['q2']
    J, E = P.J, P.E
    key = 'lem' if Q2['item'] == 'lemonade' else 'cur'
    unit = 'cup' if key == 'lem' else 'plate'
    I = dict(item=J[key], unit=J[unit], item_en=E[key], unit_en=E[unit])
    h = []

    # Q1
    names = 'ABC'
    svgs = ''.join(scatter_svg(p[1], names[i], P.plain('xax'), P.plain('yax')) for i, p in enumerate(Q1['plots']))
    h.append(q(1, 15, 'q1t') + intro('q1i', nd=V['nd']) + f'<div class="hrow3">{svgs}</div>')
    ro = Q1['opts']
    oj = '　　'.join(f'{"アイウ"[i]}　r ＝ {m(f"{v:.2f}")}' for i, v in enumerate(ro))
    ans = '　'.join(f'{names[i]}：{"アイウ"[ro.index(round(p[2], 2))]}' for i, p in enumerate(Q1['plots']))
    who = {'lemonade': 'レモネード', 'curry': 'カレー', 'crepe': 'クレープ'}
    h.append(sq('q11', 3, _each=True) + f'<p class="ch noruby">{oj}</p>' + box(10, 'abc') + A(f'{ans}（1つ3点）。参考：' + '、'.join(f'{names[i]}は{who[p[0]]}' for i, p in enumerate(Q1['plots']))))
    a_kind = '正の相関' if Q1['plots'][0][2] > 0.3 else '負の相関' if Q1['plots'][0][2] < -0.3 else '相関がない（ほとんどない）'
    h.append(sq('q12', 6) + box(14, 'ans') + A(f'{a_kind}（6点）'))

    # Q2
    th = J['th']
    rows = ''.join(f'<tr><td>{x}</td><td>{y}</td><td>{A(m(dx))}</td><td>{A(m(dy))}</td><td>{A(dx * dx)}</td><td>{A(dy * dy)}</td><td>{A(m(dx * dy))}</td></tr>'
                   for x, y, dx, dy in zip(Q2['x'], Q2['y'], Q2['dx'], Q2['dy']))
    tot = f'<tr class="tot"><td colspan="2">{lab("total")}</td><td>{A("0")}</td><td>{A("0")}</td><td>{A(Q2["sxx"])}</td><td>{A(Q2["syy"])}</td><td>{A(m(Q2["sxy"]))}</td></tr>'
    h.append('<div class="brk"></div>' + q(2, 30, 'q2t') + intro('q2i', **I)
             + f'<table class="fill wide noruby"><tr>{"".join(f"<th>{c}</th>" for c in th)}</tr>{rows}{tot}</table><p class="sm">{P.T["q2pts"]}</p>')
    h.append(sq('q21', 4) + box(12, 'xy') + A(f'x̄ ＝ {sum(Q2["x"])} ÷ 5 ＝ {Q2["xb"]}、ȳ ＝ {sum(Q2["y"])} ÷ 5 ＝ {Q2["yb"]}（1つ2点）'))
    h.append(sq('q22', 12))
    r = Q2['r']
    h.append(sq('q23', 8) + f'<div class="fm">{P.tx("rf")}</div>' + box(18, 'work')
             + A(f'r ＝ {m(Q2["sxy"])} ÷ √({Q2["sxx"]} × {Q2["syy"]}) ＝ {m(Q2["sxy"])} ÷ √{Q2["sxx"] * Q2["syy"]} ＝ {m(Q2["sxy"])} ÷ {math.sqrt(Q2["sxx"] * Q2["syy"]):.2f} ≒ {fd(r, 2)}（式4点・答え4点）'))
    kind = ('強い' if abs(r) >= 0.7 else 'やや') + ('正の相関' if r > 0 else '負の相関')
    meaning = '気温が高い日ほど、よく売れる' if r > 0 else '気温が高い日ほど、売れない'
    h.append(sq('q24', 6, **I) + box(14, 'ans') + A(f'{kind}がある（{meaning}）（6点。「正／負」で3点、「強い」で3点）'))

    # Q3
    b, a = Q2['b'], Q2['a']
    h.append('<div class="brk"></div>' + q(3, 30, 'q3t') + intro('q3i') + f'<div class="fm">{P.tx("bf")}</div>')
    h.append(sq('q31', 7) + box(18, 'work') + A(f'b ＝ {m(Q2["sxy"])} ÷ {Q2["sxx"]} ＝ {num(b)}（式3点・答え4点）'))
    h.append(sq('q32', 6) + box(18, 'work') + A(f'a ＝ {Q2["yb"]} − ({num(b)}) × {Q2["xb"]} ＝ {num(round(a, 2))}（式3点・答え3点）。式は y ＝ {num(round(a, 2))} ＋ ({num(b)}) × x'))
    h.append(sq('q33', 6, xp=Q2['xp'], **I) + box(18, 'work') + A(f'{num(round(a, 2))} ＋ ({num(b)}) × {Q2["xp"]} ＝ {num(round(Q2["yp"], 2))} → 約{round(Q2["yp"])}{J[unit]}（式3点・答え3点。(1)(2)の答えを使って正しく計算していれば正解）'))
    up = '増える' if b > 0 else '減る'
    h.append(sq('q34', 5) + box(16, 'ans') + A(f'気温が1℃上がると、{J[key]}の売れた数が平均で約{num(abs(b))}{J[unit]}{up}（5点）'))
    h.append(sq('q35', 6, xo=Q2['xo']) + box(28, 'reason') + A(f'よくない（2点）。理由：データの気温は {Q2["lo"]}〜{Q2["hi"]}℃ だけで、{Q2["xo"]}℃ はその外にある。範囲の外でも同じ直線の関係が続くとは限らない（外挿）（4点）。'))

    # Q4
    h.append('<div class="q5">' + q(4, 25, 'q4t') + intro('q4i'))
    h.append(sq('q41', 10) + box(36, 'reason') + A('正しくない（3点）。理由：イベント（お客さんの多さ）が第3の変数で、値段と売れた数の両方に影響している。値段が高いからたくさん売れたのではなく、イベントでお客さんが多かったから売れた（7点）。'))
    h.append(sq('q42', 7) + optl('q42o') + box(10, 'ans') + A('ア（7点）。条件（イベントの有無）をそろえてくらべる'))
    h.append(sq('q43', 8) + box(34, 'ans') + A('例：相関は「一方が大きいと、もう一方も大きい（小さい）」という関係があるだけで、一方が原因でもう一方が起きるとは限らない。因果関係は、一方を変えるともう一方が変わる関係（8点）。') + '</div>')
    return h
