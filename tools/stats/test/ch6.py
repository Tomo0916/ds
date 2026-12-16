"""第6章 テスト：表とグループの検定（クロス集計表・期待度数・カイ二乗検定・分散分析）。"""
import random, zlib
from common import m, f1, fd, num
N = 6

TEXT = {
'easy': {
 'title': 'キッチンカーで学ぶ統計学　第6章 テスト（{label}）',
 'q1t': 'クロス集計表と期待度数',
 'q1i': 'ある年の{n}日の記録を、天気（雨・雨以外）と、その日いちばん売れた商品（カレー・ほかの商品）で数えました。',
 'th1': ['', 'カレーが1位', 'ほかの商品が1位', '合計'], 'rain': '雨', 'norain': '雨以外',
 'q11': '(1) 雨の日のうち、カレーが1位だった日の割合は何%ですか。',
 'q12': '(2) 雨以外の日のうち、カレーが1位だった日の割合は何%ですか。',
 'q13': '(3) 天気と1位の商品に関係がない（独立）とします。下の表に、期待度数を書いてください。期待度数 ＝ 行の合計 × 列の合計 ÷ 全体の合計',
 'q13p': '配点：1マス2点、計算の式（どれか1つ）2点',
 'q2t': 'カイ二乗検定',
 'q2i': '問題1の表で、カイ二乗検定をします。',
 'q21': '(1) 下の表に、マスごとの（観測度数 − 期待度数）² ÷ 期待度数 を書いてください。',
 'q22': '(2) カイ二乗値 χ² を求めてください。',
 'q23': '(3) この表の自由度はいくつですか。',
 'q24': '(4) 自由度1のとき、有意水準5%の境目は 3.84 です。「天気と1位の商品には関係がある」と言えますか。理由も書いてください。',
 'q3t': '分散分析',
 'q3i': 'クレープを、450円・500円・550円の3つの値段で、4日ずつ売ってみました。下の表は、売れた数（個）です。',
 'th3': ['値段', '1日目', '2日目', '3日目', '4日目', 'グループの平均'],
 'q31': '(1) 3つのグループの平均を、表に書いてください。',
 'q32': '(2) 12日全体の平均を求めてください。',
 'q33': '(3) 群間平方和を求めてください。群間平方和 ＝ 日数 ×（グループの平均 − 全体の平均）² の合計',
 'q34': '(4) 群内平方和を求めてください。群内平方和 ＝（値 − グループの平均）² の合計',
 'q35': '(5) F値を求めてください。F ＝（群間平方和 ÷ 2）÷（群内平方和 ÷ 9）',
 'q36': '(6) 自由度2と9のとき、有意水準5%の境目は 4.26 です。結論を書いてください。',
 'q4t': '判断して説明する',
 'q41': '(1) 問題3の3つのグループを、t検定を3回（450円と500円、450円と550円、500円と550円）くり返してくらべると、どんな問題がありますか。',
 'q42': '(2) ある分散分析で有意になりました。Aさんは「3つのグループの平均が、すべてちがうことがわかった」と言いました。この言い方は正しいですか。理由も書いてください。',
},
'en': {
 'title': 'Statistics with a Kitchen Car — Chapter 6 Test ({label})',
 'q1t': 'Cross tables and expected counts',
 'q1i': 'The records of {n} days in one year were counted by weather (rain / not rain) and by the best-selling item of the day (curry / other items).',
 'th1': ['', 'Curry was top', 'Other item was top', 'Total'], 'rain': 'Rain', 'norain': 'Not rain',
 'q11': '(1) Of the rainy days, on what percentage of days was curry the top item?',
 'q12': '(2) Of the days without rain, on what percentage of days was curry the top item?',
 'q13': '(3) Suppose the weather and the top item are not related (independent). Write the expected counts in the table below. Expected count = row total × column total ÷ grand total',
 'q13p': 'Points: 2 for each cell, 2 for one written calculation',
 'q2t': 'Chi-square test',
 'q2i': 'We do a chi-square test on the table in Question 1.',
 'q21': '(1) In the table below, write (observed − expected)² ÷ expected for each cell.',
 'q22': '(2) Find the chi-square value χ².',
 'q23': '(3) How many degrees of freedom does this table have?',
 'q24': '(4) With 1 degree of freedom, the 5% boundary is 3.84. Can we say “the weather and the top item are related”? Give your reason.',
 'q3t': 'Analysis of variance (ANOVA)',
 'q3i': 'Crepes were sold at three prices, 450, 500 and 550 yen, for 4 days each. The table shows the number sold.',
 'th3': ['Price', 'Day 1', 'Day 2', 'Day 3', 'Day 4', 'Group mean'],
 'q31': '(1) Write the mean of each of the three groups in the table.',
 'q32': '(2) Find the mean of all 12 days.',
 'q33': '(3) Find the between-group sum of squares. Between-group sum of squares = total of days × (group mean − overall mean)²',
 'q34': '(4) Find the within-group sum of squares. Within-group sum of squares = total of (value − group mean)²',
 'q35': '(5) Find the F-value. F = (between-group sum of squares ÷ 2) ÷ (within-group sum of squares ÷ 9)',
 'q36': '(6) With 2 and 9 degrees of freedom, the 5% boundary is 4.26. Write your conclusion.',
 'q4t': 'Decide and explain',
 'q41': '(1) What is the problem if we compare the three groups in Question 3 by repeating a t-test three times (450 vs 500, 450 vs 550, 500 vs 550 yen)?',
 'q42': '(2) An ANOVA was significant. A says: “We found that the means of all three groups are different.” Is this correct? Give your reason.',
},
}

TERMS = [
 ('クロス集計表', ['Cross table', '交叉表', 'Bảng chéo', 'Tabel silang', 'Tableau croisé', 'क्रस तालिका', 'ক্রস সারণি', 'හරස් වගුව', 'ကြက်ခြေခတ်ဇယား']),
 ('観測度数', ['Observed count', '观测频数', 'Tần số quan sát', 'Frekuensi observasi', 'Effectif observé', 'अवलोकित बारम्बारता', 'পর্যবেক্ষিত গণসংখ্যা', 'නිරීක්ෂිත සංඛ්‍යාතය', 'တွေ့ရှိအကြိမ်ရေ']),
 ('期待度数', ['Expected count', '期望频数', 'Tần số kỳ vọng', 'Frekuensi harapan', 'Effectif théorique', 'अपेक्षित बारम्बारता', 'প্রত্যাশিত গণসংখ্যা', 'අපේක්ෂිත සංඛ්‍යාතය', 'မျှော်မှန်းအကြိမ်ရေ']),
 ('独立', ['Independent', '独立', 'Độc lập', 'Saling bebas', 'Indépendant', 'स्वतन्त्र', 'স্বাধীন', 'ස්වාධීන', 'လွတ်လပ်သော']),
 ('カイ二乗検定', ['Chi-square test', '卡方检验', 'Kiểm định chi bình phương', 'Uji chi-kuadrat', 'Test du khi-deux', 'काई-वर्ग परीक्षण', 'কাই-বর্গ পরীক্ষা', 'කයි-වර්ග පරීක්ෂාව', 'ကိုင်-နှစ်ထပ် စမ်းသပ်ချက်']),
 ('自由度', ['Degrees of freedom', '自由度', 'Bậc tự do', 'Derajat bebas', 'Degrés de liberté', 'स्वतन्त्रताको डिग्री', 'স্বাধীনতার মাত্রা', 'නිදහස් මාත්‍රා', 'လွတ်လပ်မှုဒီဂရီ']),
 ('有意水準', ['Significance level', '显著性水平', 'Mức ý nghĩa', 'Taraf signifikansi', 'Seuil de signification', 'सार्थकता स्तर', 'তাৎপর্যের স্তর', 'වැදගත්කම් මට්ටම', 'အဓိပ္ပာယ်ရှိမှု အဆင့်']),
 ('分散分析', ['Analysis of variance (ANOVA)', '方差分析', 'Phân tích phương sai', 'Analisis varians', 'Analyse de la variance', 'प्रसरण विश्लेषण', 'ভেদাঙ্ক বিশ্লেষণ', 'විචලතා විශ්ලේෂණය', 'ကွဲလွဲမှု ခွဲခြမ်းစိတ်ဖြာခြင်း']),
 ('群間平方和', ['Between-group sum of squares', '组间平方和', 'Tổng bình phương giữa các nhóm', 'Jumlah kuadrat antarkelompok', 'Somme des carrés intergroupes', 'समूहबीचको वर्ग योग', 'দলগুলোর মধ্যবর্তী বর্গসমষ্টি', 'කාණ්ඩ අතර වර්ග එකතුව', 'အုပ်စုကြား နှစ်ထပ်ပေါင်းလဒ်']),
 ('群内平方和', ['Within-group sum of squares', '组内平方和', 'Tổng bình phương trong nhóm', 'Jumlah kuadrat dalam kelompok', 'Somme des carrés intragroupe', 'समूहभित्रको वर्ग योग', 'দলের অভ্যন্তরীণ বর্গসমষ্টি', 'කාණ්ඩ තුළ වර්ග එකතුව', 'အုပ်စုတွင်း နှစ်ထပ်ပေါင်းလဒ်']),
 ('F値', ['F-value', 'F值', 'Giá trị F', 'Nilai F', 'Valeur F', 'F-मान', 'F-মান', 'F අගය', 'F တန်ဖိုး']),
 ('多重比較', ['Multiple comparisons', '多重比较', 'So sánh bội', 'Perbandingan ganda', 'Comparaisons multiples', 'बहु तुलना', 'বহু তুলনা', 'බහු සංසන්දනය', 'အကြိမ်များစွာ နှိုင်းယှဉ်ခြင်း']),
]

# ---------- one version ----------
def make(label):
    R = random.Random(zlib.crc32(('ch6' + label).encode()))
    V = {'label': label}
    # Q1/Q2: 2×2 table with whole-number expected counts; every cell is off by ±d
    n, r, e_rc, e_ro, e_nc, e_no, d = R.choice([
        (100, 20, 10, 10, 40, 40, 3), (100, 20, 10, 10, 40, 40, 4), (100, 20, 10, 10, 40, 40, 5),
        (200, 40, 20, 20, 80, 80, 4), (200, 40, 20, 20, 80, 80, 6), (200, 40, 20, 20, 80, 80, 8),
        (300, 60, 30, 30, 120, 120, 6), (300, 60, 30, 30, 120, 120, 9)])
    obs = [[e_rc + d, e_ro - d], [e_nc - d, e_no + d]]
    exp = [[e_rc, e_ro], [e_nc, e_no]]
    contrib = [[(obs[i][j] - exp[i][j]) ** 2 / exp[i][j] for j in range(2)] for i in range(2)]
    V['t'] = {'n': n, 'r': r, 'obs': obs, 'exp': exp, 'c': contrib, 'x2': sum(map(sum, contrib)), 'd': d}

    # Q3: three groups of 4 with whole-number means
    dd = R.choice([2, 3, 4]); mu = R.choice([12, 14, 16])
    pats = R.choice([[(-3, -1, 1, 3)] * 3, [(-2, -1, 1, 2), (-3, -1, 1, 3), (-4, -2, 2, 4)], [(-4, -2, 2, 4)] * 3, [(-3, -1, 1, 3), (-4, 0, 1, 3), (-2, -2, 1, 3)]])
    groups = []
    for gi, (base, p) in enumerate(zip((mu + dd, mu, mu - dd), pats)):
        v = [base + t for t in p]; R.shuffle(v); groups.append(v)
    means = [sum(g) / 4 for g in groups]; gm = sum(map(sum, groups)) / 12
    ssb = sum(4 * (mm - gm) ** 2 for mm in means); ssw = sum((x - mm) ** 2 for g, mm in zip(groups, means) for x in g)
    V['a'] = {'g': groups, 'means': means, 'gm': gm, 'ssb': ssb, 'ssw': ssw, 'F': (ssb / 2) / (ssw / 9)}
    return V

# ---------- question sheet ----------
def body(P, V):
    q, sq, intro, box, opts, A, lab = P.q, P.sq, P.intro, P.box, P.opts, P.A, P.lab
    t, a = V['t'], V['a']
    obs, exp, c = t['obs'], t['exp'], t['c']
    rs = [sum(r) for r in obs]; cs = [obs[0][j] + obs[1][j] for j in range(2)]
    th = P.labs('th1'); rows = [lab('rain'), lab('norain')]
    h = []

    # Q1
    tb = (f'<table class="fill t2"><tr>{"".join(f"<th>{x}</th>" for x in th)}</tr>'
          + ''.join(f'<tr><th>{rows[i]}</th><td>{obs[i][0]}</td><td>{obs[i][1]}</td><td>{rs[i]}</td></tr>' for i in range(2))
          + f'<tr><th>{lab("total")}</th><td>{cs[0]}</td><td>{cs[1]}</td><td>{t["n"]}</td></tr></table>')
    h.append(q(1, 20, 'q1t') + intro('q1i', n=t['n']) + tb)
    p1, p2 = obs[0][0] / rs[0] * 100, obs[1][0] / rs[1] * 100
    h.append(sq('q11', 5) + box(10, 'work') + A(f'{obs[0][0]} ÷ {rs[0]} ＝ {num(round(p1 / 100, 4))} → {num(round(p1, 1))}%（式2点・答え3点）'))
    h.append(sq('q12', 5) + box(10, 'work') + A(f'{obs[1][0]} ÷ {rs[1]} ＝ {num(round(p2 / 100, 4))} → {num(round(p2, 1))}%（式2点・答え3点）'))
    et = (f'<table class="fill t2"><tr>{"".join(f"<th>{x}</th>" for x in th[:3])}</tr>'
          + ''.join(f'<tr><th>{rows[i]}</th><td>{A(exp[i][0])}</td><td>{A(exp[i][1])}</td></tr>' for i in range(2)) + '</table>')
    h.append(sq('q13', 10) + f'<div class="hrow2">{et}{box(26, "work")}</div>' + f'<p class="sm">{P.T["q13p"]}</p>'
             + A(f'例：雨・カレー ＝ {rs[0]} × {cs[0]} ÷ {t["n"]} ＝ {exp[0][0]}。ほかも同じように計算する。'))

    # Q2
    ct = (f'<table class="fill t2"><tr>{"".join(f"<th>{x}</th>" for x in th[:3])}</tr>'
          + ''.join(f'<tr><th>{rows[i]}</th><td>{A(num(round(c[i][0], 4)))}</td><td>{A(num(round(c[i][1], 4)))}</td></tr>' for i in range(2)) + '</table>')
    h.append('<div class="brk"></div>' + q(2, 30, 'q2t') + intro('q2i'))
    h.append(sq('q21', 2, _each=True) + ct + A(f'例：雨・カレー ＝ ({obs[0][0]} − {exp[0][0]})² ÷ {exp[0][0]} ＝ {t["d"] ** 2} ÷ {exp[0][0]} ＝ {num(round(c[0][0], 4))}（4マスで8点）'))
    x2 = t['x2']
    h.append(sq('q22', 6) + box(20, 'work') + A(f'{" ＋ ".join(num(round(v, 4)) for r in c for v in r)} ＝ {num(round(x2, 4))}（式2点・答え4点。(1)の数を正しく合計していれば正解）'))
    h.append(sq('q23', 4) + box(14, 'ans') + A('(2 − 1) × (2 − 1) ＝ 1（4点）'))
    sig = x2 > 3.84
    h.append(sq('q24', 12) + box(42, 'reason') + A(
        (f'言える（有意）（4点）。理由：χ² ＝ {num(round(x2, 4))} が 3.84 より大きいから（8点）。雨の日はカレーが1位になりやすい。' if sig else
         f'言えない（有意ではない）（4点）。理由：χ² ＝ {num(round(x2, 4))} が 3.84 より小さいから（8点）。「関係がない」と書いた場合は4点減点（関係がないことの証明ではない）。')))

    # Q3
    g = a['g']; th3 = P.labs('th3')
    prices = ['450', '500', '550']
    yen = '円' if P.lang != 'en' else ' yen'
    rows3 = ''.join(f'<tr><th>{prices[i]}{yen}</th>{"".join(f"<td>{v}</td>" for v in g[i])}<td>{A(num(a["means"][i]))}</td></tr>' for i in range(3))
    h.append('<div class="brk"></div>' + q(3, 35, 'q3t') + intro('q3i') + f'<table class="fill t3"><tr>{"".join(f"<th>{x}</th>" for x in th3)}</tr>{rows3}</table>')
    h.append(sq('q31', 2, _each=True) + A(f'{"、".join(num(v) for v in a["means"])}（1つ2点）'))
    h.append(sq('q32', 3) + box(12, 'work') + A(f'{sum(map(sum, g))} ÷ 12 ＝ {num(a["gm"])}（3点）'))
    h.append(sq('q33', 7) + box(18, 'work') + A('4 × (' + ' ＋ '.join(f'({num(mm)} − {num(a["gm"])})²' for mm in a['means']) + f') ＝ {num(a["ssb"])}（式3点・答え4点）'))
    dev = '、'.join('{' + ', '.join(m(num(x - mm)) for x in gg) + '}' for gg, mm in zip(g, a['means']))
    h.append(sq('q34', 8) + box(26, 'work') + A(f'偏差は {dev}。2乗して全部たすと {num(a["ssw"])}（式4点・答え4点）'))
    h.append(sq('q35', 5) + box(14, 'work') + A(f'({num(a["ssb"])} ÷ 2) ÷ ({num(a["ssw"])} ÷ 9) ＝ {num(a["ssb"] / 2)} ÷ {fd(a["ssw"] / 9, 2)} ≒ {fd(a["F"], 2)}（式2点・答え3点。(3)(4)の答えを使って正しく計算していれば正解）'))
    sigF = a['F'] > 4.26
    h.append(sq('q36', 6) + box(18, 'ans') + A(
        f'F ＝ {fd(a["F"], 2)} が 4.26 より大きいので、有意水準5%で有意。値段によって、売れた数の平均に差がある（6点）' if sigF else
        f'F ＝ {fd(a["F"], 2)} が 4.26 より小さいので、有意ではない。値段によって売れた数に差があるとは言えない（6点）。「差がない」と書いた場合は3点'))

    # Q4
    h.append('<div class="q5">' + q(4, 15, 'q4t'))
    h.append(sq('q41', 7) + box(48, 'reason') + A('例：検定を何回もくり返すと、本当は差がなくても、どれかで偶然「有意」が出やすくなる（第1種の誤りがふえる）。3回なら約14%（1 − 0.95³）。だから分散分析で1回でくらべる（7点。「偶然有意が出やすくなる」の意味があれば5点以上）'))
    h.append(sq('q42', 8) + box(52, 'reason') + A('正しくない（3点）。理由：分散分析で有意とわかるのは「どこかのグループの平均がちがう」ことだけ。どのグループがちがうかは、多重比較などで調べないとわからない（5点）。') + '</div>')
    return h
