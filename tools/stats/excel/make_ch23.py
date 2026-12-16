"""第2章・第3章「Excelでやってみよう」の練習ファイルと解答ファイルを作る。

    python3 tools/stats/excel/make_ch23.py
出力:
    stats/excel/ch2_kitchencar.xlsx, stats/excel/ch3_kitchencar.xlsx          生徒用
    tools/stats/excel/out/第2章_Excel練習_解答.xlsx, 第3章_Excel練習_解答.xlsx   先生用（式入り）
セルの位置を変えたら、tools/stats/build_text.py のレッスン（2-4, 3-5）の式も直すこと。
"""
import json, random, subprocess, statistics as st
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.comments import Comment

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
JS = """global.window=global; require(process.argv[1]); const r=KC.pastRows(); const d={};
for(const x of r){const k=x[0]; d[k]=d[k]||{day:k,wd:x[2],loc:x[3],fw:x[4],pop:+x[20],w:x[6],rev:0,fc:0,rent:x[17]}; d[k].rev+=x[15]; d[k].fc+=x[16];}
console.log(JSON.stringify(Object.values(d).map(o=>({...o,profit:Math.round((o.rev-o.fc-o.rent)/10)/100}))));"""
DAYS = json.loads(subprocess.run(['node', '-e', JS, str(ROOT / 'sim/kitchencar/model.js')], capture_output=True, text=True, check=True).stdout)
TRIAL = [3, 7, 10, 11, 11, 17, 17, 18, 19, 20, 21, 22, 25, 27, 29, 31]       # 駅前16日：平均18.0、s＝8.0（ちょうど）
random.Random(16).shuffle(TRIAL)

F = 'Arial'
f_b = Font(name=F, bold=True); f_n = Font(name=F); f_t = Font(name=F, bold=True, size=12); f_s = Font(name=F, size=9, color='555555')
f_ex = Font(name=F, italic=True, color='555555'); f_in = Font(name=F, color='0000FF')
YEL = PatternFill('solid', fgColor='FFF2A8'); HEAD = PatternFill('solid', fgColor='E8E8E8'); EX = PatternFill('solid', fgColor='EEEEEE')
thin = Side(style='thin', color='999999'); BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
WRAP = Alignment(wrap_text=True, vertical='center'); CEN = Alignment(horizontal='center', vertical='center', wrap_text=True)

def head(ws, row, col, texts):
    for j, t in enumerate(texts):
        c = ws.cell(row, col + j, t); c.font = f_b; c.fill = HEAD; c.alignment = CEN; c.border = BOX

def readme(wb, title, title_en, lines, cols, url):
    rd = wb.active; rd.title = 'はじめに'
    rows = [(title, f_t), (title_en, f_b), ('', f_n)] + [(t, f_n) for t in lines] + [(f'  {url}', f_n), ('', f_n), ('列 / Columns', f_b)]
    for i, (t, f) in enumerate(rows, 1):
        rd.cell(i, 1, t).font = f
    r = len(rows) + 1
    for sheet, items in cols:
        rd.cell(r, 1, f'[{sheet}]').font = f_b; r += 1
        for k, v in items:
            rd.cell(r, 1, k).font = f_b; rd.cell(r, 2, v).font = f_n; r += 1
    rd.cell(r + 1, 1, 'データ：キッチンカー経営シミュレーションの過去データ（https://tomo0916.github.io/ds/sim/kitchencar/）').font = f_s
    rd.column_dimensions['A'].width = 18; rd.column_dimensions['B'].width = 70

def task(ws, r, col, no, text, fml, answer, fmt='0.0', example=False, given=None):
    """col = first column of the panel (No.), then text, then answer cell."""
    ws.cell(r, col, no).alignment = CEN; ws.cell(r, col).border = BOX
    c = ws.cell(r, col + 1, text); c.alignment = WRAP; c.font = f_n; c.border = BOX
    a = ws.cell(r, col + 2); a.border = BOX; a.number_format = fmt; a.font = f_n
    if given is not None:
        a.value = given; a.font = f_in
    elif example:
        a.value = fml; a.fill = EX; a.font = f_ex
        a.comment = Comment('例：このように = から始まる式を書きます。\nExample: write a formula that starts with =.', 'DS')
    else:
        a.fill = YEL
        if answer: a.value = fml
    ws.row_dimensions[r].height = 30

def legend(ws, r, col):
    c = ws.cell(r, col, '黄色のセル = 式を書くところ / Yellow cells = write a formula here'); c.font = f_s; c.fill = YEL

# ---------------- chapter 2 ----------------
def ch2(answer):
    wb = Workbook()
    readme(wb, 'キッチンカー 1年分の記録（第2章 Excel練習：確率と正規分布）', 'Kitchen car: one year of records (Chapter 2 Excel practice: probability and the normal distribution)',
           ['・「data」シートの 1行 = 1日 です（365日）。', '  One row of the "data" sheet = one day (365 days).',
            '・黄色のセルに、= から始まる式を書きます。灰色のセル（練習1）は、書き方の例です。', '  Write formulas starting with = in the yellow cells. The grey cell (task 1) is an example.',
            '・やり方は、サイトのレッスン「Excelでやってみよう」（第2章）を見てください。', '  For the steps, see the lesson "Try it in Excel" (Chapter 2) on the website.'],
           [('data', [('A  day', '日（1〜365）'), ('B  weekday', '曜日 / day of the week'), ('C  day_type', '平日 weekday・週末 weekend'), ('D  location', '場所 office・campus・park'),
                      ('E  forecast_weather', '予報の天気（前の日の夕方）sun・cloud・rain / forecast'), ('F  forecast_pop', '予報の降水確率（%）/ forecast chance of rain'),
                      ('G  weather', '実際の天気 / actual weather'), ('H  profit', '1日の利益（千円）/ profit (thousand yen)'), ('I  office_weekday', 'ここに式を書く：オフィス街・平日の利益だけ / write a formula here')])],
           'https://tomo0916.github.io/ds/stats/#2-4')
    ws = wb.create_sheet('data')
    head(ws, 1, 1, ['day', 'weekday', 'day_type', 'location', 'forecast_weather', 'forecast_pop', 'weather', 'profit', 'office_weekday'])
    for i, d in enumerate(DAYS, 2):
        row = [d['day'], d['wd'], 'weekend' if d['wd'] in ('Sat', 'Sun') else 'weekday', d['loc'], d['fw'], d['pop'], d['w'], d['profit']]
        for j, v in enumerate(row, 1): ws.cell(i, j, v).font = f_n
        ws.cell(i, 8).number_format = '0.00'
        c = ws.cell(i, 9); c.fill = YEL; c.number_format = '0.00'
        if answer: c.value = f'=IF(AND(D{i}="office",C{i}="weekday"),H{i},"")'
    ws.row_dimensions[1].height = 30; ws.freeze_panes = 'A2'
    for col, w in zip('ABCDEFGHI', [6, 9, 10, 10, 11, 9, 9, 9, 12]): ws.column_dimensions[col].width = w
    K = 11  # panel: K No., L task, M answer
    head(ws, 1, K, ['練習\nTask', 'やること / What to find', '答え（式）\nAnswer'])
    task(ws, 2, K, '1', '雨の日の数\nNumber of rainy days', '=COUNTIF(G2:G366,"rain")', answer, '0', example=True)
    task(ws, 3, K, '2', 'P(雨)：雨の日の割合\nP(rain): share of rainy days', '=M2/COUNT(H2:H366)', answer, '0.0%')
    task(ws, 4, K, '3', '晴れ予報の日数\nDays with a sunny forecast', '=COUNTIF(E2:E366,"sun")', answer, '0')
    task(ws, 5, K, '4', '晴れ予報で、実際は雨だった日数\nSunny forecast but it rained', '=COUNTIFS(E2:E366,"sun",G2:G366,"rain")', answer, '0')
    task(ws, 6, K, '5', 'P(雨｜晴れ予報)\nP(rain | sunny forecast)', '=M5/M4', answer, '0.0%')
    ws.cell(8, K, '6  降水確率ごとの表 / Rain by forecast chance').font = f_b
    head(ws, 9, K, ['forecast_pop', '日数\ndays', '雨の日\nrainy days', '割合\nrate'])
    for k, p in enumerate([0, 10, 20, 30, 50, 60, 70, 80]):
        r = 10 + k
        c = ws.cell(r, K, p); c.border = BOX; c.alignment = CEN
        for j, f, fmt in ((1, f'=COUNTIF($F$2:$F$366,K{r})', '0'), (2, f'=COUNTIFS($F$2:$F$366,K{r},$G$2:$G$366,"rain")', '0'), (3, f'=M{r}/L{r}', '0%')):
            c = ws.cell(r, K + j); c.fill = YEL; c.border = BOX; c.number_format = fmt
            if answer: c.value = f
    ws.cell(19, K, '7-10  オフィス街・平日（I列）と正規分布 / Office district on weekdays (column I) and the normal distribution').font = f_b
    task(ws, 20, K, '7', '日数 n（I列）\nNumber of days n (column I)', '=COUNT(I2:I366)', answer, '0')
    task(ws, 21, K, '7', '平均\nMean', '=AVERAGE(I2:I366)', answer, '0.0')
    task(ws, 22, K, '7', '標準偏差（STDEV.S）\nStandard deviation (STDEV.S)', '=_xlfn.STDEV.S(I2:I366)', answer, '0.0')
    task(ws, 24, K, '8', '赤字の確率（正規分布）\nChance of a loss (normal distribution)', '=_xlfn.NORM.DIST(0,M21,M22,TRUE)', answer, '0.0%')
    task(ws, 25, K, '8', '赤字の割合（実際のデータ）\nShare of loss days (actual data)', '=COUNTIF(I2:I366,"<0")/M20', answer, '0.0%')
    task(ws, 26, K, '9', '利益30千円の z\nz for a profit of 30', '=STANDARDIZE(30,M21,M22)', answer, '0.00')
    task(ws, 27, K, '9', '30千円以上になる確率\nChance of 30 or more', '=1-_xlfn.NORM.S.DIST(M26,TRUE)', answer, '0.0%')
    task(ws, 28, K, '10', '下から5%の点（20日に1日の悪い日）\nThe 5% point (a bad day once in 20)', '=_xlfn.NORM.INV(0.05,M21,M22)', answer, '0.0')
    legend(ws, 30, K)
    ws.column_dimensions['J'].width = 2; ws.column_dimensions['K'].width = 12; ws.column_dimensions['L'].width = 36; ws.column_dimensions['M'].width = 13; ws.column_dimensions['N'].width = 9
    if answer: ws.cell(1, 16, '先生用：解答（式入り）/ Teacher: answers with formulas').font = Font(name=F, bold=True, color='C00000')
    wb.active = 1
    return wb

# ---------------- chapter 3 ----------------
def ch3(answer):
    wb = Workbook()
    readme(wb, 'キッチンカー 推定の練習（第3章 Excel練習：信頼区間）', 'Kitchen car: estimation (Chapter 3 Excel practice: confidence intervals)',
           ['・「trial」シート：駅前で試しに出店した16日の利益です。', '  "trial" sheet: profit of the 16 trial days in front of the station.',
            '・「year」シート：1年（365日）の利益です。ここからExcelでくじを引きます。', '  "year" sheet: profit of the year (365 days). Draw lots from it in Excel.',
            '・黄色のセルに、= から始まる式を書きます。灰色のセルは例、青い数字は問題の数です。', '  Write formulas in the yellow cells. Grey cells are examples; blue numbers are given values.',
            '・やり方は、サイトのレッスン「Excelでやってみよう」（第3章）を見てください。', '  For the steps, see the lesson "Try it in Excel" (Chapter 3) on the website.'],
           [('trial', [('A  day', '何日目か / trial day'), ('B  profit', '1日の利益（千円）/ profit (thousand yen)')]),
            ('year', [('A  day', '日（1〜365）'), ('B  profit', '1日の利益（千円）'), ('C  rand', '式：=RAND()'), ('D  rank', '式：=RANK(…)'), ('E  sample', '式：順位が25以下なら利益 / profit if rank ≤ 25')])],
           'https://tomo0916.github.io/ds/stats/#3-5')
    ws = wb.create_sheet('trial')
    head(ws, 1, 1, ['day', 'profit'])
    for i, v in enumerate(TRIAL, 2):
        ws.cell(i, 1, i - 1).font = f_n; ws.cell(i, 2, v).font = f_n
    D = 4  # panel D No., E task, F answer
    head(ws, 1, D, ['練習\nTask', 'やること / What to find', '答え（式）\nAnswer'])
    task(ws, 2, D, '1', '日数 n\nNumber of days n', '=COUNT(B2:B17)', answer, '0', example=True)
    task(ws, 3, D, '2', '平均 x̄\nMean x̄', '=AVERAGE(B2:B17)', answer)
    task(ws, 4, D, '3', '標準偏差 s（STDEV.S）\nStandard deviation s (STDEV.S)', '=_xlfn.STDEV.S(B2:B17)', answer)
    task(ws, 5, D, '3', '参考：STDEV.P\nFor comparison: STDEV.P', '=_xlfn.STDEV.P(B2:B17)', answer)
    task(ws, 6, D, '4', '標準誤差 SE ＝ s ÷ √n\nStandard error SE = s ÷ √n', '=F4/SQRT(F2)', answer, '0.00')
    task(ws, 7, D, '5', '95%信頼区間の下の端\nLower end of the 95% CI', '=F3-2*F6', answer)
    task(ws, 8, D, '5', '95%信頼区間の上の端\nUpper end of the 95% CI', '=F3+2*F6', answer)
    task(ws, 9, D, '6', 'CONFIDENCE.T（区間の半分の幅）\nCONFIDENCE.T (half-width)', '=_xlfn.CONFIDENCE.T(0.05,F4,F2)', answer, '0.00')
    task(ws, 10, D, '6', '下の端（t分布）\nLower end (t-distribution)', '=F3-F9', answer)
    task(ws, 11, D, '6', '上の端（t分布）\nUpper end (t-distribution)', '=F3+F9', answer)
    ws.cell(13, D, '8  割合の95%信頼区間（降水確率70%の日）/ 95% CI for a proportion (days with a 70% chance of rain)').font = f_b
    task(ws, 14, D, '8', '日数 n\nNumber of days n', None, answer, '0', given=25)
    task(ws, 15, D, '8', '雨の日\nRainy days', None, answer, '0', given=17)
    task(ws, 16, D, '8', '割合 p̂\nProportion p̂', '=F15/F14', answer, '0%')
    task(ws, 17, D, '8', '標準誤差 SE\nStandard error SE', '=SQRT(F16*(1-F16)/F14)', answer, '0.000')
    task(ws, 18, D, '8', '下の端\nLower end', '=F16-2*F17', answer, '0%')
    task(ws, 19, D, '8', '上の端\nUpper end', '=F16+2*F17', answer, '0%')
    legend(ws, 21, D)
    for col, w in zip('ABCDEF', [6, 9, 2, 9, 36, 13]): ws.column_dimensions[col].width = w
    ws.freeze_panes = 'A2'

    wy = wb.create_sheet('year')
    head(wy, 1, 1, ['day', 'profit', 'rand', 'rank', 'sample'])
    for i, d in enumerate(DAYS, 2):
        wy.cell(i, 1, d['day']).font = f_n; c = wy.cell(i, 2, d['profit']); c.font = f_n; c.number_format = '0.00'
        for j in (3, 4, 5): wy.cell(i, j).fill = YEL
        if answer:
            wy.cell(i, 3, '=RAND()').number_format = '0.000'; wy.cell(i, 4, f'=RANK(C{i},$C$2:$C$366)'); wy.cell(i, 5, f'=IF(D{i}<=25,B{i},"")').number_format = '0.00'
    G = 7  # panel G No., H task, I answer
    head(wy, 1, G, ['練習\nTask', 'やること / What to find', '答え（式）\nAnswer'])
    task(wy, 2, G, '7', '本当の平均 μ（365日）\nTrue mean μ (365 days)', '=AVERAGE(B2:B366)', answer)
    task(wy, 3, G, '7', '標本の日数（E列）\nSample size (column E)', '=COUNT(E2:E366)', answer, '0')
    task(wy, 4, G, '7', '標本平均 x̄\nSample mean x̄', '=AVERAGE(E2:E366)', answer)
    task(wy, 5, G, '7', '標準偏差 s\nStandard deviation s', '=_xlfn.STDEV.S(E2:E366)', answer)
    task(wy, 6, G, '7', '下の端 x̄ − 2 × s ÷ √n\nLower end', '=I4-2*I5/SQRT(I3)', answer)
    task(wy, 7, G, '7', '上の端 x̄ + 2 × s ÷ √n\nUpper end', '=I4+2*I5/SQRT(I3)', answer)
    task(wy, 8, G, '7', 'μ をふくむ？（○ / ×）\nContains μ? (○ / ×)', '=IF(AND(I6<=I2,I2<=I7),"○","×")', answer, '@')
    wy.cell(10, G, 'F9キーを20回押して、○の回数を数えよう。 / Press F9 20 times and count the ○.').font = f_b
    head(wy, 11, G, ['回 / try', '○ / ×', ''])
    for k in range(20):
        r = 12 + k; wy.cell(r, G, k + 1).alignment = CEN; wy.cell(r, G).border = BOX; c = wy.cell(r, G + 1); c.border = BOX; c.fill = YEL
    legend(wy, 33, G)
    for col, w in zip('ABCDEFGHI', [6, 9, 8, 7, 9, 2, 9, 36, 13]): wy.column_dimensions[col].width = w
    wy.freeze_panes = 'A2'
    for w_ in (ws, wy):
        if answer: w_.cell(1, 12, '先生用：解答（式入り）/ Teacher: answers with formulas').font = Font(name=F, bold=True, color='C00000')
    wb.active = 1
    return wb

def main():
    (ROOT / 'stats/excel').mkdir(exist_ok=True); (HERE / 'out').mkdir(exist_ok=True)
    for n, fn in ((2, ch2), (3, ch3)):
        p1 = ROOT / f'stats/excel/ch{n}_kitchencar.xlsx'; fn(False).save(p1)
        p2 = HERE / f'out/第{n}章_Excel練習_解答.xlsx'; fn(True).save(p2)
        print(p1, p2, sep='\n')
    print('trial mean', st.mean(TRIAL), 'sd', st.stdev(TRIAL), TRIAL)

if __name__ == '__main__':
    main()
