"""第4章・第5章「Excelでやってみよう」の練習ファイルと解答ファイルを作る。

    python3 tools/stats/excel/make_ch45.py
出力:
    stats/excel/ch4_kitchencar.xlsx, stats/excel/ch5_kitchencar.xlsx          生徒用
    tools/stats/excel/out/第4章_Excel練習_解答.xlsx, 第5章_Excel練習_解答.xlsx   先生用（式入り）
セルの位置を変えたら、tools/stats/build_text.py のレッスン（4-4, 5-4）の式も直すこと。
"""
import json, subprocess
from pathlib import Path
from openpyxl import Workbook
from openpyxl.chart import ScatterChart, Reference, Series
from openpyxl.chart.trendline import Trendline
from openpyxl.styles import Font
import make_ch23 as base
from make_ch23 import head, readme, task, legend, f_n, F

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
JS = """global.window=global; require(process.argv[1]); const r=KC.pastRows(); const d={};
for(const x of r){const k=x[0]; d[k]=d[k]||{day:k,wd:x[2],loc:x[3],ev:x[8]||'',temp:+x[7],rev:0,fc:0,rent:+x[17],it:{}}; d[k].rev+=+x[15]; d[k].fc+=+x[16]; d[k].it[x[9]]=+x[12];}
console.log(JSON.stringify(Object.values(d).map(o=>({...o,profit:Math.round((o.rev-o.fc-o.rent)/10)/100}))));"""
DAYS = json.loads(subprocess.run(['node', '-e', JS, str(ROOT / 'sim/kitchencar/model.js')], capture_output=True, text=True, check=True).stdout)
WE = lambda d: d['wd'] in ('Sat', 'Sun')
OW = [d for d in DAYS if d['loc'] == 'office' and not WE(d)]
MON = [d['profit'] for d in OW if d['wd'] == 'Mon']; FRI = [d['profit'] for d in OW if d['wd'] == 'Fri']
CW = [d for d in DAYS if d['loc'] == 'campus' and not WE(d)]
OC = [d['profit'] for d in CW if d['ev'] == 'opencampus@campus']; NORM = [d['profit'] for d in CW if d['ev'] == '']
OFF = [d for d in DAYS if d['loc'] == 'office']

def column(ws, col, title, vals, fmt='0.00'):
    head(ws, 1, col, [title])
    for i, v in enumerate(vals, 2):
        c = ws.cell(i, col, v); c.font = f_n; c.number_format = fmt

def ch4(answer):
    wb = Workbook()
    readme(wb, 'キッチンカー 検定の練習（第4章 Excel練習：t検定）', 'Kitchen car: testing (Chapter 4 Excel practice: t-test)',
           ['・「monfri」シート：オフィス街の平日の利益。A列が月曜（23日）、B列が金曜（26日）です。', '  "monfri" sheet: office district on weekdays. Column A = Monday (23 days), column B = Friday (26 days).',
            '・「event」シート：大学の平日の利益。A列がオープンキャンパスの日（4日）、B列がふつうの日（63日）です。', '  "event" sheet: campus on weekdays. Column A = open-campus days (4), column B = ordinary days (63).',
            '・黄色のセルに式を書きます。灰色のセルは書き方の例です。', '  Write formulas in the yellow cells. The grey cell is an example.',
            '・やり方は、サイトのレッスン「Excelでやってみよう」（第4章）を見てください。', '  For the steps, see the lesson "Try it in Excel" (Chapter 4) on the website.'],
           [('monfri', [('A  monday', '月曜の利益（千円）'), ('B  friday', '金曜の利益（千円）')]), ('event', [('A  open_campus', 'オープンキャンパスの日の利益'), ('B  ordinary', 'ふつうの日の利益')])],
           'https://tomo0916.github.io/ds/stats/#4-4')
    ws = wb.create_sheet('monfri')
    column(ws, 1, 'monday', MON); column(ws, 2, 'friday', FRI)
    D = 4
    head(ws, 1, D, ['練習\nTask', 'やること / What to find', '答え（式）\nAnswer'])
    task(ws, 2, D, '1', '月曜の日数 n₁\nMonday: n₁', '=COUNT(A2:A24)', answer, '0', example=True)
    task(ws, 3, D, '2', '月曜の平均\nMonday: mean', '=AVERAGE(A2:A24)', answer)
    task(ws, 4, D, '3', '月曜の標準偏差 s₁\nMonday: s₁', '=_xlfn.STDEV.S(A2:A24)', answer)
    task(ws, 5, D, '1', '金曜の日数 n₂\nFriday: n₂', '=COUNT(B2:B27)', answer, '0')
    task(ws, 6, D, '2', '金曜の平均\nFriday: mean', '=AVERAGE(B2:B27)', answer)
    task(ws, 7, D, '3', '金曜の標準偏差 s₂\nFriday: s₂', '=_xlfn.STDEV.S(B2:B27)', answer)
    task(ws, 8, D, '4', '平均の差（月 − 金）\nDifference of means (Mon − Fri)', '=F3-F6', answer, '0.00')
    task(ws, 9, D, '4', '差の標準誤差\nStandard error of the difference', '=SQRT(F4^2/F2+F7^2/F5)', answer, '0.00')
    task(ws, 10, D, '5', 't値\nt-value', '=F8/F9', answer, '0.00')
    task(ws, 11, D, '6', 'p値（T.TEST）\np-value (T.TEST)', '=_xlfn.T.TEST(A2:A24,B2:B27,2,3)', answer, '0.000')
    task(ws, 12, D, '7', '差の95%信頼区間：下の端\n95% CI of the difference: lower', '=F8-2*F9', answer)
    task(ws, 13, D, '7', '差の95%信頼区間：上の端\n95% CI of the difference: upper', '=F8+2*F9', answer)
    legend(ws, 15, D)
    for col, w in zip('ABCDEF', [10, 10, 2, 8, 36, 13]): ws.column_dimensions[col].width = w
    ws.freeze_panes = 'A2'
    we = wb.create_sheet('event')
    column(we, 1, 'open_campus', OC); column(we, 2, 'ordinary', NORM)
    head(we, 1, D, ['練習\nTask', 'やること / What to find', '答え（式）\nAnswer'])
    task(we, 2, D, '8', 'オープンキャンパスの日の平均\nMean: open-campus days', '=AVERAGE(A2:A5)', answer)
    task(we, 3, D, '8', 'ふつうの日の平均\nMean: ordinary days', '=AVERAGE(B2:B64)', answer)
    task(we, 4, D, '8', '平均の差\nDifference of means', '=F2-F3', answer)
    task(we, 5, D, '8', 'p値（T.TEST）\np-value (T.TEST)', '=_xlfn.T.TEST(A2:A5,B2:B64,2,3)', answer, '0.00E+00')
    legend(we, 7, D)
    for col, w in zip('ABCDEF', [12, 10, 2, 8, 36, 13]): we.column_dimensions[col].width = w
    we.freeze_panes = 'A2'
    if answer:
        for w_ in (ws, we): w_.cell(1, 8, '先生用：解答（式入り）/ Teacher: answers with formulas').font = Font(name=F, bold=True, color='C00000')
    wb.active = 1
    return wb

def ch5(answer):
    wb = Workbook()
    readme(wb, 'キッチンカー 相関と回帰の練習（第5章 Excel練習）', 'Kitchen car: correlation and regression (Chapter 5 Excel practice)',
           ['・「office」シート：オフィス街の141日。B列が気温、C〜E列が商品ごとの売れた数です。', '  "office" sheet: 141 days in the office district. Column B = temperature, columns C–E = number sold of each product.',
            '・黄色のセルに式を書きます。灰色のセルは書き方の例です。', '  Write formulas in the yellow cells. The grey cell is an example.',
            '・散布図と近似曲線の作り方は、サイトのレッスン「Excelでやってみよう」（第5章）を見てください。', '  For the scatter plot and trendline, see the lesson "Try it in Excel" (Chapter 5) on the website.'],
           [('office', [('A  day', '日（1〜365）'), ('B  temp', '気温（℃）/ temperature'), ('C  lemonade', 'レモネードの売れた数 / lemonade sold'), ('D  curry', 'カレーの売れた数 / curry sold'), ('E  crepe', 'クレープの売れた数 / crepe sold')])],
           'https://tomo0916.github.io/ds/stats/#5-4')
    ws = wb.create_sheet('office')
    head(ws, 1, 1, ['day', 'temp', 'lemonade', 'curry', 'crepe'])
    for i, d in enumerate(OFF, 2):
        for j, v in enumerate([d['day'], d['temp'], d['it']['lemonade'], d['it']['curry'], d['it']['crepe']], 1): ws.cell(i, j, v).font = f_n
    G = 7; last = len(OFF) + 1
    head(ws, 1, G, ['練習\nTask', 'やること / What to find', '答え（式）\nAnswer'])
    task(ws, 2, G, '1', '日数\nNumber of days', f'=COUNT(B2:B{last})', answer, '0', example=True)
    task(ws, 3, G, '2', '相関係数：気温 × レモネード\nr: temperature × lemonade', f'=CORREL(B2:B{last},C2:C{last})', answer, '0.00')
    task(ws, 4, G, '2', '相関係数：気温 × カレー\nr: temperature × curry', f'=CORREL(B2:B{last},D2:D{last})', answer, '0.00')
    task(ws, 5, G, '2', '相関係数：気温 × クレープ\nr: temperature × crepe', f'=CORREL(B2:B{last},E2:E{last})', answer, '0.00')
    task(ws, 6, G, '3', '傾き b（SLOPE）\nSlope b (SLOPE)', f'=SLOPE(C2:C{last},B2:B{last})', answer, '0.00')
    task(ws, 7, G, '3', '切片 a（INTERCEPT）\nIntercept a (INTERCEPT)', f'=INTERCEPT(C2:C{last},B2:B{last})', answer, '0.00')
    task(ws, 8, G, '4', '30℃のときの予測（FORECAST）\nPrediction at 30°C (FORECAST)', f'=FORECAST(30,C2:C{last},B2:B{last})', answer, '0.0')
    task(ws, 9, G, '5', '決定係数 R²（RSQ）\nR² (RSQ)', f'=RSQ(C2:C{last},B2:B{last})', answer, '0.00')
    task(ws, 10, G, '6', '相関係数：レモネード × カレー\nr: lemonade × curry', f'=CORREL(C2:C{last},D2:D{last})', answer, '0.00')
    legend(ws, 12, G)
    for col, w in zip('ABCDEFGHI', [6, 7, 10, 8, 8, 2, 8, 36, 13]): ws.column_dimensions[col].width = w
    ws.freeze_panes = 'A2'
    if answer:
        ch = ScatterChart(); ch.title = '気温とレモネード / Temperature and lemonade'; ch.style = 13
        ch.x_axis.title = '気温（℃）'; ch.y_axis.title = '売れた数 / sold'
        s = Series(Reference(ws, min_col=3, min_row=2, max_row=last), Reference(ws, min_col=2, min_row=2, max_row=last), title='lemonade')
        s.marker.symbol = 'circle'; s.marker.size = 5; s.graphicalProperties.line.noFill = True
        s.trendline = Trendline(trendlineType='linear', dispEq=True, dispRSqr=True)
        ch.series.append(s); ch.legend = None; ch.roundedCorners = False; ch.x_axis.delete = False; ch.y_axis.delete = False
        ch.title.overlay = False; ch.x_axis.title.overlay = False; ch.y_axis.title.overlay = False; ch.width = 18; ch.height = 10
        ws.add_chart(ch, 'K2')
        ws.cell(1, 11, '先生用：解答（式入り）/ Teacher: answers with formulas').font = Font(name=F, bold=True, color='C00000')
    wb.active = 1
    return wb

def main():
    (HERE / 'out').mkdir(exist_ok=True)
    for n, fn in ((4, ch4), (5, ch5)):
        p1 = ROOT / f'stats/excel/ch{n}_kitchencar.xlsx'; fn(False).save(p1)
        p2 = HERE / f'out/第{n}章_Excel練習_解答.xlsx'; fn(True).save(p2)
        print(p1, p2, sep='\n')
    print(len(MON), len(FRI), len(OC), len(NORM), len(OFF))

if __name__ == '__main__':
    main()
