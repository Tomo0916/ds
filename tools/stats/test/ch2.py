"""第2章 テスト：確率と分布（相対度数・大数の法則・条件付き確率・独立・正規分布・標準化）。"""
import math, random, zlib
from common import ROWS, m, f1, fd, num, ncdf
N = 2

TEXT = {
'easy': {
 'title': 'キッチンカーで学ぶ統計学　第2章 テスト（{label}）',
 'q1t': '確率をデータで確かめる',
 'q1i': '下の表は、これまでの記録です。前の日にわかる降水確率（雨がふる確率の予報）ごとに、日数と、本当に雨がふった日数を数えました。',
 'th1': ['降水確率', '日数', '雨がふった日数'],
 'q11': '(1) 降水確率{p}%の日に、本当に雨がふった割合（相対度数）を求めてください。%で、小数第1位まで書いてください。',
 'q12': '(2) 降水確率30%の日は、雨がふった日が0日（0%）でした。このことから「降水確率30%の日は、雨がふらない」と言えますか。表を見て、理由も書いてください。',
 'q13': '(3) 来年、降水確率{p}%の日が{n}日あるとします。雨がふる日は、だいたい何日だと考えられますか。表の相対度数を使ってください。',
 'days': '答え　　　　　　日',
 'q2t': '条件付き確率と独立',
 'q2i': 'ある年の{n}日の記録を、「イベントがあった日・なかった日」と「売り切れた日・売り切れなかった日」に分けて数えました。',
 'th2': ['', '売り切れた', '売り切れなかった', '合計'], 'ev1': 'イベントあり', 'ev0': 'イベントなし',
 'q21': '(1) {n}日の中から、1日をでたらめに選びます。その日が「売り切れた日」である確率を求めてください。',
 'q22': '(2) イベントがあった日だけを考えます。売り切れた日の割合 P(売り切れ｜イベントあり) を求めてください。',
 'q23': '(3) イベントがなかった日の、売り切れた日の割合 P(売り切れ｜イベントなし) を求めてください。',
 'q24': '(4) 「イベント」と「売り切れ」は独立ですか。(1)〜(3)の答えを使って、理由も書いてください。',
 'q3t': '正規分布と標準化',
 'q3i': 'ある場所の平日の1日の利益は、平均 {mu} 千円、標準偏差 {sd} 千円の正規分布に、ほぼしたがうとします。下の表は、z 以下になる確率です（標準正規分布）。',
 'zrow': 'z 以下になる確率', 'axis': '利益（千円）',
 'q31': '(1) 利益が {x} 千円の日の z を求めてください。',
 'q32': '(2) 利益が {a} 千円から {b} 千円までの日は、だいたい何%ですか。',
 'q33': '(3) 利益が {x} 千円より大きい日は、何%ですか。表を使ってください。',
 'q34': '(4) 赤字（利益が0千円より小さい）の日は、何%ですか。表を使ってください。（ヒント：正規分布は左右対称です）',
 'q35': '(5) 1年に、この場所の平日は {n} 日あります。赤字の日は、だいたい何日あると考えられますか。',
 'q4t': '判断して説明する',
 'q4i': '場所Aと場所Bの平日の利益は、どちらも正規分布に、ほぼしたがいます。問題3の表を使ってもいいです。',
 'th4': ['', '平均（千円）', '標準偏差（千円）'], 'A': '場所A', 'B': '場所B',
 'q41': '(1) 場所Aと場所Bで、利益が0千円になるときの z を、それぞれ求めてください。',
 'zab': 'A：z ＝　　　　　　　　　　B：z ＝',
 'q42': '(2) あなたは、赤字の日がなるべく少ない場所を選びたいです。場所Aと場所Bの、どちらを選びますか。(1)の z を使って、理由を書いてください。',
 'place': '答え　場所　　　　　理由',
},
'en': {
 'title': 'Statistics with a Kitchen Car — Chapter 2 Test ({label})',
 'q1t': 'Checking probability with data',
 'q1i': 'The table below comes from past records. For each chance of rain in the forecast (known the day before), we counted the days and the days when it really rained.',
 'th1': ['Chance of rain', 'Days', 'Days with rain'],
 'q11': '(1) On days with a {p}% chance of rain, what share of days really had rain (the relative frequency)? Give a percentage to 1 decimal place.',
 'q12': '(2) On days with a 30% chance of rain, it rained on 0 days (0%). Can we say “on days with a 30% chance of rain, it does not rain”? Look at the table and give your reason.',
 'q13': '(3) Next year, suppose there are {n} days with a {p}% chance of rain. About how many of them will have rain? Use the relative frequency in the table.',
 'days': 'Answer:　　　　　　days',
 'q2t': 'Conditional probability and independence',
 'q2i': 'The records of {n} days in one year were counted by “event day or not” and “sold out or not”.',
 'th2': ['', 'Sold out', 'Not sold out', 'Total'], 'ev1': 'Event', 'ev0': 'No event',
 'q21': '(1) You choose 1 of the {n} days at random. What is the probability that it is a sold-out day?',
 'q22': '(2) Think only about the event days. What is the share of sold-out days, P(sold out | event)?',
 'q23': '(3) What is the share of sold-out days on days without an event, P(sold out | no event)?',
 'q24': '(4) Are “event” and “sold out” independent? Use your answers to (1)–(3) to explain.',
 'q3t': 'The normal distribution and standardization',
 'q3i': 'At one place, the daily profit on weekdays roughly follows a normal distribution with a mean of {mu} thousand yen and a standard deviation of {sd} thousand yen. The table below shows the probability of being z or less (standard normal distribution).',
 'zrow': 'Probability of z or less', 'axis': 'Profit (thousand yen)',
 'q31': '(1) Find z for a day with a profit of {x} thousand yen.',
 'q32': '(2) About what percentage of days have a profit between {a} and {b} thousand yen?',
 'q33': '(3) What percentage of days have a profit of more than {x} thousand yen? Use the table.',
 'q34': '(4) What percentage of days have a loss (a profit less than 0)? Use the table. (Hint: the normal distribution is symmetric.)',
 'q35': '(5) There are {n} weekdays at this place in a year. About how many days with a loss can we expect?',
 'q4t': 'Decide and explain',
 'q4i': 'The weekday profits at Place A and Place B both roughly follow normal distributions. You may use the table in Question 3.',
 'th4': ['', 'Mean (thousand yen)', 'Standard deviation (thousand yen)'], 'A': 'Place A', 'B': 'Place B',
 'q41': '(1) For Place A and Place B, find z when the profit is 0 thousand yen.',
 'zab': '',
 'q42': '(2) You want a place with as few loss days as possible. Which place do you choose, A or B? Use the z values from (1) to explain why.',
 'place': 'Answer: Place　　　　Reason:',
},
}

TERMS = [
 ('確率', ['Probability', '概率', 'Xác suất', 'Peluang', 'Probabilité', 'सम्भाव्यता', 'সম্ভাবনা', 'සම්භාවිතාව', 'ဖြစ်နိုင်ခြေ']),
 ('相対度数', ['Relative frequency', '相对频率', 'Tần suất tương đối', 'Frekuensi relatif', 'Fréquence relative', 'सापेक्ष बारम्बारता', 'আপেক্ষিক গণসংখ্যা', 'සාපේක්ෂ සංඛ්‍යාතය', 'ဆက်စပ် အကြိမ်ရေ']),
 ('大数の法則', ['Law of large numbers', '大数定律', 'Luật số lớn', 'Hukum bilangan besar', 'Loi des grands nombres', 'ठूला सङ्ख्याको नियम', 'বৃহৎ সংখ্যার সূত্র', 'විශාල සංඛ්‍යා නියමය', 'ကိန်းကြီးများ၏ ဥပဒေ']),
 ('降水確率', ['Chance of rain', '降水概率', 'Xác suất mưa', 'Peluang hujan', 'Probabilité de pluie', 'वर्षाको सम्भावना', 'বৃষ্টির সম্ভাবনা', 'වැසි සම්භාවිතාව', 'မိုးရွာနိုင်ခြေ']),
 ('条件付き確率', ['Conditional probability', '条件概率', 'Xác suất có điều kiện', 'Peluang bersyarat', 'Probabilité conditionnelle', 'सशर्त सम्भाव्यता', 'শর্তাধীন সম্ভাবনা', 'කොන්දේසිගත සම්භාවිතාව', 'အခြေအနေပေါ်မူတည်သော ဖြစ်နိုင်ခြေ']),
 ('独立', ['Independent', '独立', 'Độc lập', 'Saling bebas', 'Indépendant', 'स्वतन्त्र', 'স্বাধীন', 'ස්වාධීන', 'အမှီအခိုကင်းသော']),
 ('売り切れ', ['Sold out', '售罄', 'Bán hết', 'Habis terjual', 'Épuisé', 'बिक्री सकियो', 'বিক্রি শেষ', 'විකිණී අවසන්', 'ရောင်းကုန်']),
 ('正規分布', ['Normal distribution', '正态分布', 'Phân phối chuẩn', 'Distribusi normal', 'Loi normale', 'सामान्य वितरण', 'পরিমিত বিন্যাস', 'ප්‍රමත ව්‍යාප්තිය', 'ပုံမှန် ဖြန့်ဝေမှု']),
 ('標準化', ['Standardization', '标准化', 'Chuẩn hóa', 'Standardisasi', 'Centrage-réduction', 'मानकीकरण', 'প্রমিতকরণ', 'ප්‍රමතකරණය', 'စံသတ်မှတ်ခြင်း']),
 ('平均', ['Mean', '平均值', 'Trung bình', 'Rata-rata', 'Moyenne', 'औसत', 'গড়', 'මධ්‍යන්‍යය', 'ပျမ်းမျှ']),
 ('標準偏差', ['Standard deviation', '标准差', 'Độ lệch chuẩn', 'Simpangan baku', 'Écart-type', 'मानक विचलन', 'আদর্শ বিচ্যুতি', 'සම්මත අපගමනය', 'စံသွေဖည်မှု']),
 ('赤字', ['Loss', '亏损', 'Lỗ', 'Rugi', 'Perte', 'घाटा', 'লোকসান', 'අලාභය', 'အရှုံး']),
]

ZT = [(0.5, 0.691), (1.0, 0.841), (1.5, 0.933), (2.0, 0.977), (2.5, 0.994)]
PHI = dict(ZT)

# ---------- one version ----------
def make(label):
    R = random.Random(zlib.crc32(('ch2' + label).encode()))
    V = {'label': label}

    # Q1: chance of rain table (real data, one row per day)
    seen, tab = set(), {}
    for r in ROWS:
        if r['day'] in seen: continue
        seen.add(r['day']); p = r['forecast_pop']
        n, k = tab.get(p, (0, 0)); tab[p] = (n + 1, k + (r['weather'] == 'rain'))
    V['t1'] = [(p, *tab[p]) for p in sorted(tab) if p > 0]
    p1 = R.choice([50, 60, 70, 80])
    n1, k1 = tab[p1]
    nice = {50: [20, 40], 60: [36], 70: [25, 50], 80: [14, 28]}
    p3 = R.choice([p for p in nice if p != p1]); n3 = R.choice(nice[p3])
    V['q1'] = {'p': p1, 'n': n1, 'k': k1, 'rel': k1 / n1 * 100, 'p3': p3, 'n3': n3, 'k3': tab[p3][1], 'm3': tab[p3][0], 'e3': n3 * tab[p3][1] / tab[p3][0]}

    # Q2: 2×2 table, event × sold out
    cand = []
    for n in (100, 120, 150, 200):
        for e in (20, 25, 30, 40, 50):
            if e > n * 0.4: continue
            for a in (0.4, 0.5, 0.6, 0.7, 0.8):
                for b in (0.05, 0.1, 0.15, 0.2, 0.25):
                    ea, nb = e * a, (n - e) * b
                    if a - b < 0.3 or abs(ea - round(ea)) > 1e-9 or abs(nb - round(nb)) > 1e-9: continue
                    tot = round(ea) + round(nb)
                    if abs(tot / n * 1000 - round(tot / n * 1000)) > 1e-9: continue
                    cand.append((n, e, round(ea), round(nb)))
    n, e, se, sn = R.choice(cand)
    V['q2'] = {'n': n, 'e': e, 'se': se, 'ne': n - e, 'sn': sn, 'sold': se + sn}

    # Q3: normal model. z0 = mean / sd is the z of a loss; z1 for the upper question
    sd = R.choice([6, 8, 10, 12])
    z0 = R.choice([1.0, 1.5, 2.0]); mu = z0 * sd
    z1 = R.choice([z for z in (1.5, 2.0, 2.5) if z != z0])
    k2 = R.choice([1, 2])
    V['q3'] = {'mu': int(mu), 'sd': sd, 'z0': z0, 'z1': z1, 'x1': int(mu + z1 * sd), 'k2': k2,
               'a': int(mu - k2 * sd), 'b': int(mu + k2 * sd), 'days': R.choice([200, 240, 250])}

    # Q4: high mean but wide vs. lower mean but narrow
    while True:
        sa = R.choice([10, 12, 16, 20]); za = R.choice([1.0, 1.5]); ma = za * sa
        sb = R.choice([4, 6, 8]); zb = R.choice([2.0, 2.5]); mb = zb * sb
        if ma == int(ma) and mb < ma: break
    wide = {'m': int(ma), 's': sa, 'z': -za}; narrow = {'m': int(mb), 's': sb, 'z': -zb}
    if R.random() < .5: V['q4'] = {'A': wide, 'B': narrow, 'safe': 'B'}
    else: V['q4'] = {'A': narrow, 'B': wide, 'safe': 'A'}
    return V

# ---------- drawing ----------
def bell_svg(mu, sd, axis):
    W, H, L, B = 520, 128, 20, 28
    lo, hi = mu - 3.2 * sd, mu + 3.2 * sd
    sx = lambda x: L + (x - lo) / (hi - lo) * (W - 2 * L)
    sy = lambda y: H - B - y * (H - B - 12)
    d = ' '.join(f'{"M" if i == 0 else "L"}{sx(lo + i * (hi - lo) / 120):.1f} {sy(math.exp(-((lo + i * (hi - lo) / 120 - mu) / sd) ** 2 / 2)):.1f}' for i in range(121))
    s = [f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" class="hg bell">', f'<path d="{d}" class="curve"/>']
    for k in (-2, -1, 0, 1, 2):
        x = mu + k * sd
        s.append(f'<line x1="{sx(x):.1f}" x2="{sx(x):.1f}" y1="{sy(math.exp(-k * k / 2)):.1f}" y2="{sy(0):.1f}" class="{"mid" if k == 0 else "tick"}"/>')
        s.append(f'<text x="{sx(x):.1f}" y="{sy(0) + 14:.1f}" class="xt">{m(int(x))}</text>')
    s.append(f'<line x1="{L}" x2="{W - L}" y1="{sy(0):.1f}" y2="{sy(0):.1f}" class="ax"/><text x="{W - L}" y="{H - 2}" class="xl">{axis}</text></svg>')
    return ''.join(s)

# ---------- question sheet ----------
def body(P, V):
    q, sq, intro, box, opts, A, lab = P.q, P.sq, P.intro, P.box, P.opts, P.A, P.lab
    Q1, Q2, Q3, Q4 = V['q1'], V['q2'], V['q3'], V['q4']
    h = []

    # Q1
    th = P.labs('th1')
    t = (f'<table class="fill t1"><tr><th>{th[0]}</th>{"".join(f"<td><b>{p}%</b></td>" for p, _, _ in V["t1"])}</tr>'
         f'<tr><th>{th[1]}</th>{"".join(f"<td>{n}</td>" for _, n, _ in V["t1"])}</tr>'
         f'<tr><th>{th[2]}</th>{"".join(f"<td>{k}</td>" for _, _, k in V["t1"])}</tr></table>')
    h.append(q(1, 20, 'q1t') + intro('q1i') + t)
    h.append(sq('q11', 6, p=Q1['p']) + box(14, 'work') + A(f'{Q1["k"]} ÷ {Q1["n"]} ＝ {fd(Q1["k"] / Q1["n"], 3)} → {f1(Q1["rel"])}%（式3点・答え3点。四捨五入のちがいは正解）'))
    h.append(sq('q12', 8) + box(22, 'reason') + A('言えない（3点）。理由：降水確率30%の日は2日しかない。回数が少ないと、相対度数は偶然で大きくぶれる（大数の法則：回数が多いほど確率に近づく）（5点）。「日数が少ない」の意味があれば5点。'))
    h.append(sq('q13', 6, p=Q1['p3'], n=Q1['n3']) + box(14, 'days') + A(f'{Q1["n3"]} × {Q1["k3"]} ÷ {Q1["m3"]} ＝ {num(round(Q1["e3"], 1))} → 約{round(Q1["e3"])}日（式3点・答え3点。表の相対度数 {f1(Q1["k3"] / Q1["m3"] * 100)}% を使っていれば正解）'))

    # Q2
    th = P.labs('th2')
    r = lambda k, a, b, c: f'<tr><th>{lab(k)}</th><td>{a}</td><td>{b}</td><td>{c}</td></tr>'
    t = (f'<table class="fill t2"><tr>{"".join(f"<th>{c}</th>" for c in th)}</tr>' + r('ev1', Q2['se'], Q2['e'] - Q2['se'], Q2['e'])
         + r('ev0', Q2['sn'], Q2['ne'] - Q2['sn'], Q2['ne']) + r('total', Q2['sold'], Q2['n'] - Q2['sold'], Q2['n']) + '</table>')
    h.append('<div class="brk"></div>' + q(2, 25, 'q2t') + intro('q2i', n=Q2['n']) + t)
    pa, pb, pc = Q2['sold'] / Q2['n'], Q2['se'] / Q2['e'], Q2['sn'] / Q2['ne']
    h.append(sq('q21', 5, n=Q2['n']) + box(18, 'work') + A(f'{Q2["sold"]} ÷ {Q2["n"]} ＝ {num(round(pa, 4))}（{num(round(pa * 100, 1))}%）（式2点・答え3点。分数・小数・%のどれでもよい）'))
    h.append(sq('q22', 6) + box(18, 'work') + A(f'{Q2["se"]} ÷ {Q2["e"]} ＝ {num(round(pb, 4))}（{num(round(pb * 100, 1))}%）（式3点・答え3点）。分母は「イベントがあった日」の{Q2["e"]}日'))
    h.append(sq('q23', 5) + box(18, 'work') + A(f'{Q2["sn"]} ÷ {Q2["ne"]} ＝ {num(round(pc, 4))}（{num(round(pc * 100, 1))}%）（式2点・答え3点）'))
    h.append(sq('q24', 9) + box(34, 'reason') + A(f'独立ではない（3点）。理由：イベントがある日は{num(round(pb * 100, 1))}%、ない日は{num(round(pc * 100, 1))}%で、イベントがあるかどうかで売り切れの確率が変わるから（6点）。'
                                                  f'全体の{num(round(pa * 100, 1))}%とくらべて説明してもよい。独立なら、どちらも同じ確率になる。'))

    # Q3
    zt = f'<table class="fill zt"><tr><th>z</th>{"".join(f"<td>{z:.1f}</td>" for z, _ in ZT)}</tr><tr><th>{lab("zrow")}</th>{"".join(f"<td>{p:.3f}</td>" for _, p in ZT)}</tr></table>'
    h.append('<div class="brk"></div>' + q(3, 35, 'q3t') + intro('q3i', mu=Q3['mu'], sd=Q3['sd']) + zt + bell_svg(Q3['mu'], Q3['sd'], P.plain('axis')))
    up = 1 - PHI[Q3['z1']]; lossp = 1 - PHI[Q3['z0']]
    h.append(sq('q31', 7, x=Q3['x1']) + box(12, 'work') + A(f'z ＝ ({Q3["x1"]} − {Q3["mu"]}) ÷ {Q3["sd"]} ＝ {Q3["z1"]:.1f}（式4点・答え3点）'))
    h.append(sq('q32', 6, a=m(Q3['a']), b=Q3['b']) + box(10, 'ans') + A(f'約{68 if Q3["k2"] == 1 else 95}%（平均 ± {Q3["k2"]}標準偏差。z ＝ −{Q3["k2"]} 〜 {Q3["k2"]}）（6点）。表から {"0.841 − 0.159 ＝ 0.682" if Q3["k2"] == 1 else "0.977 − 0.023 ＝ 0.954"} と計算してもよい'))
    h.append(sq('q33', 8, x=Q3['x1']) + box(12, 'work') + A(f'1 − {PHI[Q3["z1"]]:.3f} ＝ {up:.3f} → {up * 100:.1f}%（式4点・答え4点）'))
    h.append(sq('q34', 7) + box(12, 'work') + A(f'z ＝ (0 − {Q3["mu"]}) ÷ {Q3["sd"]} ＝ −{Q3["z0"]:.1f}（3点）。左右対称なので、z が −{Q3["z0"]:.1f} 以下の確率 ＝ z が {Q3["z0"]:.1f} 以上の確率 ＝ 1 − {PHI[Q3["z0"]]:.3f} ＝ {lossp:.3f} → {lossp * 100:.1f}%（4点）'))
    e = Q3['days'] * lossp
    h.append(sq('q35', 7, n=Q3['days']) + box(12, 'days') + A(f'{Q3["days"]} × {lossp:.3f} ＝ {e:.2f} → 約{round(e)}日（式3点・答え4点。(4)の答えをまちがえていても、その答えを使って正しく計算していれば4点）'))

    # Q4
    th = P.labs('th4'); a, b = Q4['A'], Q4['B']
    t = f'<table class="fill"><tr>{"".join(f"<th>{c}</th>" for c in th)}</tr><tr><th>{lab("A")}</th><td>{a["m"]}</td><td>{a["s"]}</td></tr><tr><th>{lab("B")}</th><td>{b["m"]}</td><td>{b["s"]}</td></tr></table>'
    h.append('<div class="q5">' + q(4, 20, 'q4t') + intro('q4i') + t)
    za, zb = a['z'], b['z']
    h.append(sq('q41', 5, _each=True) + box(22, 'zab') + A(f'A：(0 − {a["m"]}) ÷ {a["s"]} ＝ {m(f"{za:.1f}")}　B：(0 − {b["m"]}) ÷ {b["s"]} ＝ {m(f"{zb:.1f}")}'))
    S = Q4['safe']; zs, zo = (za, zb) if S == 'A' else (zb, za)
    ps, po = 1 - PHI[-zs], 1 - PHI[-zo]
    other = 'B' if S == 'A' else 'A'
    hi = 'A' if a['m'] > b['m'] else 'B'
    h.append(sq('q42', 10) + box(60, 'place') + A(f'場所{S}（4点）。理由の例：場所{S}は z ＝ {m(f"{zs:.1f}")} で、場所{other}の z ＝ {m(f"{zo:.1f}")} より0が平均から遠い（標準偏差何個分も離れている）ので、赤字になりにくい（6点）。'
                                                   f'参考：赤字の確率は 場所{S} 約{ps * 100:.1f}%、場所{other} 約{po * 100:.1f}%。平均が大きいのは場所{hi}だが、ばらつきも考えることが大切。') + '</div>')
    return h
