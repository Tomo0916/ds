"""第4章 テスト：検定（帰無仮説・並べかえ検定・p値・有意水準・2種類の誤り・t検定）。"""
import math, random, zlib
from common import m, f1, fd, num
N = 4

TEXT = {
'easy': {
 'title': 'キッチンカーで学ぶ統計学　第4章 テスト（{label}）',
 'q1t': '仮説を立てる',
 'q1i': '店長は「{loc}では、{g1}のほうが{g2}より利益が大きい」と考えました。そこで、{g1}と{g2}の利益をくらべることにしました。',
 'q11': '(1) 帰無仮説はどれですか。1つ選んでください。',
 'q11o': ['{g1}のほうが、平均の利益が大きい', '{g1}と{g2}の平均の利益に、差はない', '{g2}のほうが、平均の利益が大きい'],
 'q12': '(2) 並べかえ検定の手順です。正しい順番に並べてください。',
 'q12o': ['「{g1}」「{g2}」のラベルをくじで入れかえて、平均の差を計算する', '実際のデータで、{g1}と{g2}の平均の差を計算する', '入れかえを1000回くり返し、実際の差と同じかそれ以上の差が出た割合を数える'],
 'order': '答え　　　　→　　　　→',
 'q2t': 'p値を読む',
 'q2i': '帰無仮説が正しいとして、ラベルの入れかえを1000回くり返しました。下のグラフは、入れかえたときの「平均の差」の分布です。実際の差は {d} 千円でした。入れかえで、差の大きさ（プラスでもマイナスでも）が {d} 以上になったのは {k} 回でした。',
 'axis': '平均の差（千円）', 'ycnt': '回数', 'act': '実際の差',
 'q21': '(1) p値を求めてください。',
 'q22': '(2) 有意水準を5%とします。「{g1}と{g2}の平均の利益には、差がある」と言えますか。理由も書いてください。',
 'q23': '(3) p値の意味として、正しいものを1つ選んでください。',
 'q23o': ['本当に差がある確率', '本当は差がないときに、偶然で、実際と同じかそれ以上の差が出る確率', '帰無仮説が正しい確率'],
 'q3t': 't検定（手で計算する）',
 'q3i': '{loc}の「{g1}」と「{g2}」の利益をくらべます。下の表は、それぞれの日数・平均・標準偏差です（単位：千円）。',
 'th': ['', '日数 n', '平均 x̄', '標準偏差 s'],
 'q31': '(1) 平均の差（{g1} − {g2}）を求めてください。',
 'q32': '(2) 差の標準誤差 SE ＝ √（s₁² ÷ n₁ ＋ s₂² ÷ n₂）を求めてください。',
 'q33': '(3) t値 ＝（平均の差）÷ SE を求めてください。',
 'q34': '(4) |t| がおよそ2より大きければ、有意水準5%で有意です。結論を書いてください。',
 'q35': '(5) 差の95%信頼区間（差 − 2 × SE 〜 差 ＋ 2 × SE）を求めてください。',
 'ci': '答え　　　　　　　〜　　　　　　　千円',
 'q4t': '判断して説明する',
 'q41': '(1) 本当は差がないのに、「差がある」と判断してしまうまちがいを何といいますか。1つ選んでください。',
 'q41o': ['第1種の誤り', '第2種の誤り'],
 'q42': '(2) ある店長は、メニューの組み合わせを{c}通り試して、それぞれを有意水準5%で検定しました。本当はどれも差がないとすると、「有意」という結果は、だいたい何回出てしまいますか。',
 'times': '答え　　　　　　回',
 'q43': '(3) 別の検定では、p ＝ {p} でした。Aさんは「これで、差がないことが証明された」と言いました。この言い方は正しいですか。理由も書いてください。',
},
'en': {
 'title': 'Statistics with a Kitchen Car — Chapter 4 Test ({label})',
 'q1t': 'Making hypotheses',
 'q1i': 'The manager thinks: “At the {loc_en}, the profit is larger on {g1_en} than on {g2_en}.” So we decided to compare the profit on {g1_en} and {g2_en}.',
 'q11': '(1) Which is the null hypothesis? Choose one.',
 'q11o': ['The mean profit is larger on {g1_en}', 'There is no difference in the mean profit between {g1_en} and {g2_en}', 'The mean profit is larger on {g2_en}'],
 'q12': '(2) These are the steps of a permutation test. Put them in the correct order.',
 'q12o': ['Swap the labels “{g1_en}” and “{g2_en}” by lottery and calculate the difference in means', 'Calculate the real difference in means between {g1_en} and {g2_en} in the data', 'Repeat the swapping 1000 times and count the share of differences as large as the real one or larger'],
 'order': 'Answer:　　　　→　　　　→',
 'q2t': 'Reading a p-value',
 'q2i': 'Assuming the null hypothesis is true, we swapped the labels 1000 times. The graph below shows the distribution of the “difference in means” after swapping. The real difference was {d} thousand yen. In the swaps, the size of the difference (plus or minus) was {d} or more {k} times.',
 'axis': 'Difference in means (thousand yen)', 'ycnt': 'Count', 'act': 'Real difference',
 'q21': '(1) Find the p-value.',
 'q22': '(2) The significance level is 5%. Can we say “there is a difference in mean profit between {g1_en} and {g2_en}”? Give your reason.',
 'q23': '(3) Which sentence correctly explains the p-value? Choose one.',
 'q23o': ['The probability that there really is a difference', 'The probability that, when there is really no difference, a difference as large as the real one or larger appears by chance', 'The probability that the null hypothesis is true'],
 'q3t': 't-test (calculate by hand)',
 'q3i': 'We compare the profit on “{g1_en}” and “{g2_en}” at the {loc_en}. The table shows the number of days, the mean and the standard deviation of each (thousand yen).',
 'th': ['', 'Days n', 'Mean x̄', 'Standard deviation s'],
 'q31': '(1) Find the difference in means ({g1_en} − {g2_en}).',
 'q32': '(2) Find the standard error of the difference, SE = √(s₁² ÷ n₁ + s₂² ÷ n₂).',
 'q33': '(3) Find the t-value = (difference in means) ÷ SE.',
 'q34': '(4) If |t| is larger than about 2, the result is significant at the 5% level. Write your conclusion.',
 'q35': '(5) Find the 95% confidence interval of the difference (difference − 2 × SE to difference + 2 × SE).',
 'ci': 'Answer:　　　　　to　　　　　thousand yen',
 'q4t': 'Decide and explain',
 'q41': '(1) What do we call the mistake of deciding “there is a difference” when there is really no difference? Choose one.',
 'q41o': ['Type I error', 'Type II error'],
 'q42': '(2) A manager tried {c} menu combinations and tested each one at the 5% significance level. If there is really no difference in any of them, about how many “significant” results will appear?',
 'times': 'Answer:　　　　　times',
 'q43': '(3) In another test, p = {p}. A says: “Now it is proved that there is no difference.” Is this statement correct? Give your reason.',
},
}

TERMS = [
 ('仮説', ['Hypothesis', '假设', 'Giả thuyết', 'Hipotesis', 'Hypothèse', 'परिकल्पना', 'অনুমান', 'කල්පිතය', 'ယူဆချက်']),
 ('帰無仮説', ['Null hypothesis', '零假设', 'Giả thuyết không', 'Hipotesis nol', 'Hypothèse nulle', 'शून्य परिकल्पना', 'শূন্য অনুমান', 'ශූන්‍ය කල්පිතය', 'Null hypothesis']),
 ('並べかえ検定', ['Permutation test', '置换检验', 'Kiểm định hoán vị', 'Uji permutasi', 'Test de permutation', 'क्रमपरिवर्तन परीक्षण', 'বিন্যাস পরিবর্তন পরীক্ষা', 'ප්‍රතිස්ථාපන පරීක්ෂණය', 'Permutation test']),
 ('p値', ['p-value', 'p值', 'Giá trị p', 'Nilai p', 'Valeur p', 'p-मान', 'p-মান', 'p අගය', 'p တန်ဖိုး']),
 ('有意水準', ['Significance level', '显著性水平', 'Mức ý nghĩa', 'Taraf signifikansi', 'Seuil de signification', 'सार्थकता स्तर', 'তাৎপর্যের স্তর', 'වැදගත්කම් මට්ටම', 'အဓိပ္ပာယ်ရှိမှု အဆင့်']),
 ('有意', ['Significant', '显著', 'Có ý nghĩa', 'Signifikan', 'Significatif', 'सार्थक', 'তাৎপর্যপূর্ণ', 'වැදගත්', 'အဓိပ္ပာယ်ရှိသော']),
 ('第1種の誤り', ['Type I error', '第一类错误', 'Sai lầm loại I', 'Kesalahan tipe I', 'Erreur de type I', 'पहिलो प्रकारको त्रुटि', 'প্রথম ধরনের ভুল', 'පළමු වර්ගයේ දෝෂය', 'ပထမအမျိုးအစား အမှား']),
 ('第2種の誤り', ['Type II error', '第二类错误', 'Sai lầm loại II', 'Kesalahan tipe II', 'Erreur de type II', 'दोस्रो प्रकारको त्रुटि', 'দ্বিতীয় ধরনের ভুল', 'දෙවන වර්ගයේ දෝෂය', 'ဒုတိယအမျိုးအစား အမှား']),
 ('標準誤差', ['Standard error', '标准误差', 'Sai số chuẩn', 'Galat baku', 'Erreur type', 'मानक त्रुटि', 'আদর্শ ত্রুটি', 'සම්මත දෝෂය', 'စံအမှား']),
 ('t値', ['t-value', 't值', 'Giá trị t', 'Nilai t', 'Valeur t', 't-मान', 't-মান', 't අගය', 't တန်ဖိုး']),
 ('信頼区間', ['Confidence interval', '置信区间', 'Khoảng tin cậy', 'Selang kepercayaan', 'Intervalle de confiance', 'विश्वास अन्तराल', 'আস্থা ব্যবধান', 'විශ්වාස ප්‍රාන්තරය', 'ယုံကြည်မှုကြားကာလ']),
]

PAIRS = [  # place, group 1, group 2 (Japanese / English)
 ('オフィス街', '金曜日', '月曜日', 'office district', 'Fridays', 'Mondays'),
 ('公園', '晴れの日', 'くもりの日', 'park', 'sunny days', 'cloudy days'),
 ('大学', '気温25℃以上の日', '気温25℃未満の日', 'campus', 'days of 25 °C or more', 'days under 25 °C'),
]

# ---------- one version ----------
def make(label):
    R = random.Random(zlib.crc32(('ch4' + label).encode()))
    V = {'label': label}
    V['p1'] = R.choice(PAIRS); V['p3'] = R.choice([p for p in PAIRS if p != V['p1']])

    # Q2: a permutation distribution drawn from a normal curve; k is counted from the drawing itself
    target = R.choice([0.01, 0.03, 0.08, 0.15, 0.3])
    sdp = R.choice([2.0, 2.5, 3.0])
    z = {0.01: 2.58, 0.03: 2.17, 0.08: 1.75, 0.15: 1.44, 0.3: 1.04}[target]
    d = round(z * sdp, 1)
    sim = [R.gauss(0, sdp) for _ in range(1000)]
    k = sum(abs(v) >= d for v in sim)
    V['q2'] = {'d': d, 'k': k, 'p': k / 1000, 'sim': sim, 'sdp': sdp}

    # Q3: t-test with tidy numbers
    s1, s2, n1, n2, se = R.choice([(8, 6, 16, 16, 2.5), (12, 9, 36, 36, 2.5), (6, 8, 25, 25, 2.0), (9, 12, 25, 25, 3.0), (10, 10, 50, 50, 2.0), (6, 8, 16, 16, 2.5)])
    t = R.choice([1.2, 1.6, 2.4, 2.8, 3.2])
    diff = round(t * se, 1)
    x2 = R.choice([10.0, 12.0, 14.5, 16.0, 18.5]); x1 = round(x2 + diff, 1)
    V['q3'] = {'s1': s1, 's2': s2, 'n1': n1, 'n2': n2, 'se': se, 'diff': diff, 'x1': x1, 'x2': x2, 't': diff / se}

    V['q4'] = {'c': R.choice([20, 40, 60, 100]), 'p': R.choice([0.24, 0.31, 0.45, 0.62])}
    return V

# ---------- drawing ----------
def perm_svg(sim, d, sdp, axis, ycnt, act):
    W, H, L, B, TP = 520, 170, 36, 30, 16
    lim = math.ceil(4 * sdp)
    bw = sdp / 3
    nb = int(math.ceil(2 * lim / bw))
    cnt = [0] * nb
    for v in sim:
        i = int((v + lim) // bw)
        if 0 <= i < nb: cnt[i] += 1
    ymax = max(cnt); ystep = 20 if ymax > 60 else 10; ymax = int(math.ceil((ymax + 5) / ystep) * ystep)
    sx = lambda x: L + (x + lim) / (2 * lim) * (W - L - 10)
    sy = lambda c: H - B - c / ymax * (H - B - TP)
    s = [f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" class="hg">']
    for c in range(0, ymax + 1, ystep):
        s.append(f'<line x1="{L}" x2="{W - 10}" y1="{sy(c):.1f}" y2="{sy(c):.1f}" class="gl"/><text x="{L - 5}" y="{sy(c) + 3.5:.1f}" class="yt">{c}</text>')
    for i, c in enumerate(cnt):
        if c: s.append(f'<rect x="{sx(-lim + i * bw):.1f}" y="{sy(c):.1f}" width="{sx(-lim + (i + 1) * bw) - sx(-lim + i * bw):.1f}" height="{sy(0) - sy(c):.1f}" class="bar"/>')
    step = 2 if lim <= 10 else 4
    for t in range(-lim // step * step, lim + 1, step):
        s.append(f'<line x1="{sx(t):.1f}" x2="{sx(t):.1f}" y1="{sy(0):.1f}" y2="{sy(0) + 4:.1f}" class="ax"/><text x="{sx(t):.1f}" y="{sy(0) + 15:.1f}" class="xt">{m(t)}</text>')
    for v in (-d, d):
        s.append(f'<line x1="{sx(v):.1f}" x2="{sx(v):.1f}" y1="{TP}" y2="{sy(0):.1f}" class="act"/><text x="{sx(v):.1f}" y="{TP - 4}" class="actl">{m(f"{v:g}")}</text>')
    s.append(f'<text x="{sx(d) + 4:.1f}" y="{TP + 12}" class="actl" style="text-anchor:start">{act}</text>')
    s.append(f'<line x1="{L}" x2="{W - 10}" y1="{sy(0):.1f}" y2="{sy(0):.1f}" class="ax"/><text x="{W - 10}" y="{H - 2}" class="xl">{axis}</text><text x="2" y="{TP - 4}" class="yl">{ycnt}</text></svg>')
    return ''.join(s)

# ---------- question sheet ----------
def body(P, V):
    q, sq, intro, box, opts, optl, A, lab = P.q, P.sq, P.intro, P.box, P.opts, P.optl, P.A, P.lab
    Q2, Q3, Q4 = V['q2'], V['q3'], V['q4']
    loc, g1, g2, loc_en, g1_en, g2_en = V['p1']
    G = dict(loc=loc, g1=g1, g2=g2, loc_en=loc_en, g1_en=g1_en, g2_en=g2_en)
    h = []

    # Q1
    h.append(q(1, 15, 'q1t') + intro('q1i', **G))
    h.append(sq('q11', 5) + optl('q11o', **G) + box(10, 'ans') + A('イ（5点）'))
    h.append(sq('q12', 10) + optl('q12o', **G) + box(10, 'order') + A('イ → ア → ウ（10点。順番が1か所ちがう場合は4点）'))

    # Q2
    h.append('<div class="brk"></div>' + q(2, 25, 'q2t') + intro('q2i', d=num(Q2['d']), k=Q2['k']) +
             perm_svg(Q2['sim'], Q2['d'], Q2['sdp'], P.plain('axis'), P.plain('ycnt'), P.plain('act')))
    sig = Q2['p'] < 0.05
    h.append(sq('q21', 7) + box(12, 'work') + A(f'{Q2["k"]} ÷ 1000 ＝ {num(Q2["p"])}（式3点・答え4点）'))
    h.append(sq('q22', 8, **G) + box(20, 'reason') + A(
        (f'言える（有意な差がある）（3点）。理由：p ＝ {num(Q2["p"])} が有意水準 0.05 より小さいから（5点）。' if sig else
         f'言えない（有意な差があるとは言えない）（3点）。理由：p ＝ {num(Q2["p"])} が有意水準 0.05 より大きいから（5点）。「差がない」と書いた場合は2点減点（差がないことの証明ではない）。')))
    h.append(sq('q23', 10) + optl('q23o') + box(10, 'ans') + A('イ（10点）'))

    # Q3
    loc, g1, g2, loc_en, g1_en, g2_en = V['p3']
    G = dict(loc=loc, g1=g1, g2=g2, loc_en=loc_en, g1_en=g1_en, g2_en=g2_en)
    th = P.labs('th')
    g1l = g1 if P.lang == 'easy' else g1_en if P.lang == 'en' else f'{g1}<br><small>{g1_en}</small>'
    g2l = g2 if P.lang == 'easy' else g2_en if P.lang == 'en' else f'{g2}<br><small>{g2_en}</small>'
    t = (f'<table class="fill"><tr>{"".join(f"<th>{c}</th>" for c in th)}</tr>'
         f'<tr><th>{g1l}</th><td>{Q3["n1"]}</td><td>{f1(Q3["x1"])}</td><td>{f1(Q3["s1"])}</td></tr>'
         f'<tr><th>{g2l}</th><td>{Q3["n2"]}</td><td>{f1(Q3["x2"])}</td><td>{f1(Q3["s2"])}</td></tr></table>')
    h.append('<div class="brk"></div>' + q(3, 35, 'q3t') + intro('q3i', **G) + t)
    tv, se, dd = Q3['t'], Q3['se'], Q3['diff']
    h.append(sq('q31', 5, **G) + box(12, 'work') + A(f'{f1(Q3["x1"])} − {f1(Q3["x2"])} ＝ {f1(dd)}千円（5点）'))
    a1, a2 = Q3['s1'] ** 2 / Q3['n1'], Q3['s2'] ** 2 / Q3['n2']
    h.append(sq('q32', 10) + box(18, 'work') + A(f'√({Q3["s1"]}² ÷ {Q3["n1"]} ＋ {Q3["s2"]}² ÷ {Q3["n2"]}) ＝ √({num(round(a1, 4))} ＋ {num(round(a2, 4))}) ＝ √{num(round(a1 + a2, 4))} ＝ {num(se)}（式5点・答え5点）'))
    h.append(sq('q33', 8) + box(12, 'work') + A(f'{f1(dd)} ÷ {num(se)} ＝ {fd(tv, 2)}（式4点・答え4点）'))
    h.append(sq('q34', 6) + box(16, 'ans') + A(
        f'|t| ＝ {fd(tv, 2)} は2より大きいので、有意水準5%で有意な差がある（{g1}のほうが利益が大きい）（6点）' if abs(tv) > 2 else
        f'|t| ＝ {fd(tv, 2)} は2より小さいので、有意な差があるとは言えない（6点）。「差がない」と書いた場合は3点'))
    lo, hi = dd - 2 * se, dd + 2 * se
    h.append(sq('q35', 6) + box(14, 'ci') + A(f'{f1(dd)} ± 2 × {num(se)} → {f1(lo)}〜{f1(hi)}千円（6点）。'
                                              + ('区間が0をふくまないので、(4)の「有意」と同じ結論になる。' if lo > 0 else '区間が0をふくむので、(4)の「有意とは言えない」と同じ結論になる。')))

    # Q4
    h.append('<div class="q5">' + q(4, 25, 'q4t'))
    h.append(sq('q41', 5) + opts('q41o') + box(10, 'ans') + A('ア（5点）'))
    h.append(sq('q42', 8, c=Q4['c']) + box(14, 'times') + A(f'{Q4["c"]} × 0.05 ＝ {num(Q4["c"] * 0.05)}回（式4点・答え4点）。有意水準5%だと、差がなくても20回に1回くらいは「有意」になる（第1種の誤り）'))
    h.append(sq('q43', 12, p=num(Q4['p'])) + box(30, 'reason') + A(
        f'正しくない（4点）。理由：p ＝ {num(Q4["p"])} が大きいのは「差があるとは言えない」という意味で、「差がない」ことの証明ではない。'
        'データが少ないと、本当は差があっても見つけられないことがある（第2種の誤り）（8点）。') + '</div>')
    return h
