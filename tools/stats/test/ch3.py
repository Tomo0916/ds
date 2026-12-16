"""第3章 テスト：推定（母集団と標本・無作為抽出・標本の標準偏差・標準誤差・信頼区間・割合の推定）。"""
import math, random, zlib
from common import m, f1, fd, num
N = 3

TEXT = {
'easy': {
 'title': 'キッチンカーで学ぶ統計学　第3章 テスト（{label}）',
 'q1t': '母集団と標本',
 'q1i': 'あなたは、駅前にキッチンカーを出したとき、1日の利益が平均でいくらになるかを知りたいです。そこで、駅前に{nd}日だけ出店して、利益を記録しました。',
 'q11': '(1) この調べ方で、「母集団」と「標本」は、それぞれどれですか。ア〜エから1つずつ選んでください。',
 'q11o': ['駅前に出店した{nd}日の利益', '駅前に出店したときの、すべての日の利益', 'オフィス街の365日の利益', '{nd}日の利益の平均'],
 'popsamp': '母集団　　　　　　　　標本',
 'q12': '(2) {nd}日の選び方として、いちばんよいのはどれですか。1つ選んで、理由も書いてください。',
 'q12o': ['晴れの日だけを選ぶ', '売れそうな金曜日だけを選ぶ', 'くじで日を選ぶ（無作為抽出）'],
 'q2t': '標本の標準偏差（手で計算する）',
 'q2i': '駅前に5日出店したときの利益です（単位：千円）。この5日を標本として、母集団の標準偏差を考えます。',
 'th': ['値', '偏差（値 − x̄）', '偏差の2乗'],
 'q2pts': '配点：偏差 1つ1点、偏差の2乗 1つ1点',
 'q21': '(1) 標本平均 x̄ を求めてください。',
 'q22': '(2) 上の表をうめてください。',
 'q23': '(3) 偏差の2乗の合計を n − 1 で割って、分散 s² を求めてください。',
 'q24': '(4) 標本の標準偏差 s を求めてください。',
 'q3t': '標準誤差と信頼区間',
 'q3i': '駅前に{nd}日出店しました。利益の標本平均は x̄ ＝ {xb} 千円、標本の標準偏差は s ＝ {s} 千円でした。',
 'q31': '(1) 標準誤差 SE ＝ s ÷ √n を求めてください。',
 'q32': '(2) 母平均 μ の95%信頼区間を求めてください。（x̄ − 2 × SE 〜 x̄ ＋ 2 × SE）',
 'ci': '答え　　　　　　　〜　　　　　　　千円',
 'q33': '(3) 日数を4倍の{nd}日にすると、標準誤差は何倍になりますか。',
 'q34': '(4) 95%信頼区間の意味として、正しいものを1つ選んでください。',
 'q34o': ['駅前の利益の95%が、この区間に入る。', 'この作り方で区間を何回も作ると、そのうち約95%の区間が、母平均 μ をふくむ。', '母平均 μ は、95%の確率で x̄ と同じになる。'],
 'q35': '(5) オフィス街の平日の平均は 15.2 千円です。「駅前のほうが、オフィス街より平均の利益が大きい」と、はっきり言えますか。(2)の区間を使って、理由も書いてください。',
 'q4t': '割合を推定する',
 'q4i': '新しいメニューについて、お客さん{nd}人にアンケートをしました。「また食べたい」と答えた人は{k}人でした。',
 'q41': '(1) 「また食べたい」と答えた人の割合 p̂ を求めてください。',
 'q42': '(2) 標準誤差 SE ＝ √（p̂ ×（1 − p̂）÷ n）を求めてください。',
 'q43': '(3) 95%信頼区間（p̂ − 2 × SE 〜 p̂ ＋ 2 × SE）を求めてください。%で書いてください。',
 'cip': '答え　　　　　　　%　〜　　　　　　　%',
},
'en': {
 'title': 'Statistics with a Kitchen Car — Chapter 3 Test ({label})',
 'q1t': 'Population and sample',
 'q1i': 'You want to know the mean daily profit when the kitchen car opens in front of the station. So you opened there for only {nd} days and recorded the profit.',
 'q11': '(1) In this study, which is the population and which is the sample? Choose one each from ア–エ.',
 'q11o': ['The profit on the {nd} days at the station', 'The profit on all possible days at the station', 'The profit on 365 days in the office district', 'The mean profit of the {nd} days'],
 'popsamp': 'Population:　　　　　Sample:',
 'q12': '(2) What is the best way to choose the {nd} days? Choose one and give your reason.',
 'q12o': ['Choose only sunny days', 'Choose only Fridays, when sales seem good', 'Choose days by lottery (random sampling)'],
 'q2t': 'Sample standard deviation (calculate by hand)',
 'q2i': 'The profit on 5 days at the station (thousand yen). We use these 5 days as a sample to think about the standard deviation of the population.',
 'th': ['Value', 'Deviation (value − x̄)', 'Squared deviation'],
 'q2pts': 'Points: each deviation 1, each squared deviation 1',
 'q21': '(1) Find the sample mean x̄.',
 'q22': '(2) Fill in the table above.',
 'q23': '(3) Divide the sum of squared deviations by n − 1 to find the variance s².',
 'q24': '(4) Find the sample standard deviation s.',
 'q3t': 'Standard error and confidence intervals',
 'q3i': 'The car opened at the station on {nd} days. The sample mean profit was x̄ = {xb} thousand yen and the sample standard deviation was s = {s} thousand yen.',
 'q31': '(1) Find the standard error SE = s ÷ √n.',
 'q32': '(2) Find the 95% confidence interval for the population mean μ. (x̄ − 2 × SE to x̄ + 2 × SE)',
 'ci': 'Answer:　　　　　to　　　　　thousand yen',
 'q33': '(3) If the number of days is 4 times larger ({nd} days), how many times larger is the standard error?',
 'q34': '(4) Which sentence correctly explains a 95% confidence interval? Choose one.',
 'q34o': ['95% of the daily profits at the station fall in this interval.', 'If we make intervals this way many times, about 95% of them contain the population mean μ.', 'The population mean μ is equal to x̄ with a probability of 95%.'],
 'q35': '(5) The mean weekday profit in the office district is 15.2 thousand yen. Can we clearly say “the mean profit is larger at the station than in the office district”? Use the interval in (2) and give your reason.',
 'q4t': 'Estimating a proportion',
 'q4i': 'We asked {nd} customers about a new menu item. {k} of them answered “I want to eat it again”.',
 'q41': '(1) Find the proportion p̂ of customers who answered “I want to eat it again”.',
 'q42': '(2) Find the standard error SE = √(p̂ × (1 − p̂) ÷ n).',
 'q43': '(3) Find the 95% confidence interval (p̂ − 2 × SE to p̂ + 2 × SE). Write it in %.',
 'cip': 'Answer:　　　　　% to　　　　　%',
},
}

TERMS = [
 ('母集団', ['Population', '总体', 'Tổng thể', 'Populasi', 'Population', 'समष्टि', 'সমগ্রক', 'සංගහනය', 'စုစုပေါင်းအုပ်စု']),
 ('標本', ['Sample', '样本', 'Mẫu', 'Sampel', 'Échantillon', 'नमुना', 'নমুনা', 'නියැදිය', 'နမူနာ']),
 ('無作為抽出', ['Random sampling', '随机抽样', 'Chọn mẫu ngẫu nhiên', 'Pengambilan sampel acak', 'Échantillonnage aléatoire', 'अनियमित नमुना छनोट', 'দৈব নমুনায়ন', 'සසම්භාවී නියැදීම', 'ကျပန်းနမူနာရွေးချယ်ခြင်း']),
 ('母平均', ['Population mean', '总体平均值', 'Trung bình tổng thể', 'Rata-rata populasi', 'Moyenne de la population', 'समष्टिको औसत', 'সমগ্রকের গড়', 'සංගහන මධ්‍යන්‍යය', 'စုစုပေါင်းအုပ်စု၏ ပျမ်းမျှ']),
 ('標本平均', ['Sample mean', '样本平均值', 'Trung bình mẫu', 'Rata-rata sampel', "Moyenne de l'échantillon", 'नमुनाको औसत', 'নমুনার গড়', 'නියැදි මධ්‍යන්‍යය', 'နမူနာ ပျမ်းမျှ']),
 ('分散', ['Variance', '方差', 'Phương sai', 'Varians', 'Variance', 'प्रसरण', 'ভেদাঙ্ক', 'විචලතාව', 'ကွဲလွဲမှု']),
 ('標準偏差', ['Standard deviation', '标准差', 'Độ lệch chuẩn', 'Simpangan baku', 'Écart-type', 'मानक विचलन', 'আদর্শ বিচ্যুতি', 'සම්මත අපගමනය', 'စံသွေဖည်မှု']),
 ('標準誤差', ['Standard error', '标准误差', 'Sai số chuẩn', 'Galat baku', 'Erreur type', 'मानक त्रुटि', 'আদর্শ ত্রুটি', 'සම්මත දෝෂය', 'စံအမှား']),
 ('信頼区間', ['Confidence interval', '置信区间', 'Khoảng tin cậy', 'Selang kepercayaan', 'Intervalle de confiance', 'विश्वास अन्तराल', 'আস্থা ব্যবধান', 'විශ්වාස ප්‍රාන්තරය', 'ယုံကြည်မှုကြားကာလ']),
 ('割合', ['Proportion', '比例', 'Tỉ lệ', 'Proporsi', 'Proportion', 'अनुपात', 'অনুপাত', 'අනුපාතය', 'အချိုး']),
 ('アンケート', ['Survey', '问卷调查', 'Khảo sát', 'Survei', 'Questionnaire', 'सर्वेक्षण', 'জরিপ', 'සමීක්ෂණය', 'စစ်တမ်း']),
]

# ---------- one version ----------
def make(label):
    R = random.Random(zlib.crc32(('ch3' + label).encode()))
    V = {'label': label}
    V['q1'] = {'nd': R.choice([10, 16, 20])}

    # Q2: five values, integer mean, sum of squares = 4k² (so s is a whole number)
    while True:
        mu = R.randint(14, 24)
        x = [R.randint(mu - 14, mu + 14) for _ in range(5)]
        if sum(x) != 5 * mu or len(set(x)) < 5: continue
        ss = sum((v - mu) ** 2 for v in x)
        k = math.isqrt(ss // 4)
        if ss % 4 == 0 and k * k * 4 == ss and 4 <= k <= 9: break
    dev = [v - mu for v in x]
    V['q2'] = {'x': x, 'mean': mu, 'dev': dev, 'dev2': [d * d for d in dev], 'ss': ss, 'var': ss // 4, 's': k}

    # Q3: nice standard errors
    n, s = R.choice([(16, 8), (16, 12), (25, 10), (25, 15), (36, 12), (36, 18), (64, 16)])
    se = s / math.sqrt(n)
    xb = R.choice([16.5, 17.0, 18.0, 19.0, 20.0, 21.5, 22.0, 23.0])
    V['q3'] = {'n': n, 's': s, 'se': se, 'xb': xb, 'lo': xb - 2 * se, 'hi': xb + 2 * se}

    # Q4: proportion with a tidy standard error
    nn, p = R.choice([(100, .64), (100, .36), (100, .2), (100, .8), (100, .9), (400, .5), (400, .2), (400, .9), (400, .64)])
    V['q4'] = {'n': nn, 'k': round(nn * p), 'p': p, 'se': math.sqrt(p * (1 - p) / nn)}
    return V

# ---------- question sheet ----------
def body(P, V):
    q, sq, intro, box, opts, optl, A, lab = P.q, P.sq, P.intro, P.box, P.opts, P.optl, P.A, P.lab
    Q1, Q2, Q3, Q4 = V['q1'], V['q2'], V['q3'], V['q4']
    h = []

    # Q1
    nd = Q1['nd']
    h.append(q(1, 15, 'q1t') + intro('q1i', nd=nd))
    h.append(sq('q11', 6, nd=nd) + optl('q11o', nd=nd) + box(10, 'popsamp') + A('母集団：イ（3点）　標本：ア（3点）'))
    h.append(sq('q12', 9, nd=nd) + optl('q12o') + box(24, 'reason') + A('ウ（4点）。理由：くじで選ぶと、天気や曜日にかたよらず、全体（母集団）をよく表す標本になるから。アやイは、利益が大きくなりやすい日だけを選んでいて、かたよる（5点）。'))

    # Q2
    sep = ', ' if P.lang == 'en' else '、'
    th = P.labs('th')
    rows = ''.join(f'<tr><td>{m(v)}</td><td>{A(m(d))}</td><td>{A(d2)}</td></tr>' for v, d, d2 in zip(Q2['x'], Q2['dev'], Q2['dev2']))
    h.append('<div class="brk"></div>' + q(2, 25, 'q2t') + intro('q2i') + f'<p class="nums">{sep.join(m(v) for v in Q2["x"])}</p>'
             + f'<table class="fill dv"><tr>{"".join(f"<th>{c}</th>" for c in th)}</tr>{rows}<tr class="tot"><td>{lab("total")}</td><td>{A("0")}</td><td>{A(Q2["ss"])}</td></tr></table>'
             + f'<p class="sm">{P.T["q2pts"]}</p>')
    h.append(sq('q21', 5) + box(14, 'work') + A(f'({" + ".join(m(v) for v in Q2["x"])}) ÷ 5 ＝ {5 * Q2["mean"]} ÷ 5 ＝ {Q2["mean"]}千円（式2点・答え3点）'))
    h.append(sq('q22', 10))
    h.append(sq('q23', 5) + box(14, 'work') + A(f'{Q2["ss"]} ÷ (5 − 1) ＝ {Q2["ss"]} ÷ 4 ＝ {Q2["var"]}（式3点・答え2点）。5で割った場合（{num(Q2["ss"] / 5)}）は1点'))
    h.append(sq('q24', 5) + box(12, 'work') + A(f'√{Q2["var"]} ＝ {Q2["s"]}千円（5点）。(3)をまちがえていても、その答えの√を正しく出せていれば3点'))

    # Q3
    n4 = 4 * Q3['n']
    h.append('<div class="brk"></div>' + q(3, 35, 'q3t') + intro('q3i', nd=Q3['n'], xb=f1(Q3['xb']), s=f1(Q3['s'])))
    h.append(sq('q31', 7) + box(14, 'work') + A(f'SE ＝ {Q3["s"]} ÷ √{Q3["n"]} ＝ {Q3["s"]} ÷ {math.isqrt(Q3["n"])} ＝ {num(Q3["se"])}（式4点・答え3点）'))
    h.append(sq('q32', 10) + box(18, 'ci') + A(f'{f1(Q3["xb"])} − 2 × {num(Q3["se"])} ＝ {f1(Q3["lo"])}、{f1(Q3["xb"])} ＋ 2 × {num(Q3["se"])} ＝ {f1(Q3["hi"])} → {f1(Q3["lo"])}〜{f1(Q3["hi"])}千円（式4点・下限3点・上限3点）'))
    h.append(sq('q33', 6, nd=n4) + box(12, 'ans') + A(f'1/2倍（半分）（6点）。√{n4} ＝ {math.isqrt(n4)} は √{Q3["n"]} ＝ {math.isqrt(Q3["n"])} の2倍なので、SE ＝ {num(Q3["se"] / 2)} になる'))
    h.append(sq('q34', 6) + optl('q34o') + box(10, 'ans') + A('イ（6点）'))
    inside = Q3['lo'] <= 15.2 <= Q3['hi']
    h.append(sq('q35', 6) + box(22, 'reason') + A(
        (f'言えない（2点）。理由：95%信頼区間 {f1(Q3["lo"])}〜{f1(Q3["hi"])} の中に 15.2 が入っている。駅前の本当の平均が15.2より小さい可能性もある（4点）。')
        if inside else
        (f'言える（2点）。理由：95%信頼区間 {f1(Q3["lo"])}〜{f1(Q3["hi"])} が、ぜんぶ 15.2 より大きい（4点）。※ただし95%の確かさでの判断。くわしくは第4章の検定で確かめる。')))

    # Q4
    p, se = Q4['p'], Q4['se']
    h.append('<div class="q5">' + q(4, 25, 'q4t') + intro('q4i', nd=Q4['n'], k=Q4['k']))
    h.append(sq('q41', 5) + box(12, 'work') + A(f'{Q4["k"]} ÷ {Q4["n"]} ＝ {num(p)}（5点。{num(round(p * 100))}% でもよい）'))
    h.append(sq('q42', 10) + box(18, 'work') + A(f'√({num(p)} × {num(round(1 - p, 2))} ÷ {Q4["n"]}) ＝ √{num(round(p * (1 - p) / Q4["n"], 8))} ＝ {num(round(se, 4))}（式5点・答え5点）'))
    lo, hi = (p - 2 * se) * 100, (p + 2 * se) * 100
    h.append(sq('q43', 10) + box(16, 'cip') + A(f'{num(p)} ± 2 × {num(round(se, 4))} ＝ {num(p)} ± {num(round(2 * se, 4))} → {num(round(lo, 1))}%〜{num(round(hi, 1))}%（式4点・下限3点・上限3点）') + '</div>')
    return h
