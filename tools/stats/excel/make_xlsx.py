"""第1章「Excelでやってみよう」の練習ファイルと解答ファイルを作る。

    python3 tools/stats/excel/make_xlsx.py
出力:
    stats/excel/ch1_kitchencar.xlsx                       生徒用（サイトからダウンロード）
    tools/stats/excel/out/第1章_Excel練習_解答.xlsx        先生用（式が入っている）
レイアウト（セルの位置）を変えたら、tools/stats/build_text.py のレッスン「Excelでやってみよう」の式も直すこと。
"""
import json, subprocess, statistics as st
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.chart import BarChart, Reference
from openpyxl.comments import Comment

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
JS = """global.window=global; require(process.argv[1]); const r=KC.pastRows(); const d={};
for(const x of r){const k=x[0]; d[k]=d[k]||{day:k,month:x[1],wd:x[2],loc:x[3],w:x[6],temp:x[7],rev:0,fc:0,rent:x[17]}; d[k].rev+=x[15]; d[k].fc+=x[16];}
console.log(JSON.stringify(Object.values(d).map(o=>({...o,profit:(o.rev-o.fc-o.rent)/1000}))));"""
DAYS = json.loads(subprocess.run(['node', '-e', JS, str(ROOT / 'sim/kitchencar/model.js')], capture_output=True, text=True, check=True).stdout)

N = len(DAYS); LAST = N + 1                      # data rows 2..366
H = f'$H$2:$H${LAST}'; E = f'$E$2:$E${LAST}'; Dc = f'$D$2:$D${LAST}'
BINS = list(range(-35, 60, 5))                   # 以上 lo, 未満 lo+5
FT, CT = 13, 35                                  # first row of frequency table / cross table body

F = 'Arial'
f_b = Font(name=F, bold=True); f_n = Font(name=F); f_t = Font(name=F, bold=True, size=12); f_s = Font(name=F, size=9, color='555555')
f_ex = Font(name=F, italic=True, color='555555')
YEL = PatternFill('solid', fgColor='FFF2A8'); HEAD = PatternFill('solid', fgColor='E8E8E8'); EX = PatternFill('solid', fgColor='EEEEEE')
thin = Side(style='thin', color='999999'); BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
WRAP = Alignment(wrap_text=True, vertical='center')

TASKS = [  # row, no, text, formula (answer file)
    (2, '1', '日数（データの行の数）\nNumber of days (rows)', f'=COUNT(H2:H{LAST})'),
    (3, '2', '利益の平均\nMean profit', f'=AVERAGE(H2:H{LAST})'),
    (4, '3', '利益の中央値\nMedian profit', f'=MEDIAN(H2:H{LAST})'),
    (5, '4', '赤字の日数（利益 < 0）\nDays with a loss (profit < 0)', f'=COUNTIF(H2:H{LAST},"<0")'),
    (6, '5', '偏差の合計（I列）\nSum of deviations (column I)', f'=SUM(I2:I{LAST})'),
    (7, '5', '分散（J列の平均）\nVariance (mean of column J)', f'=AVERAGE(J2:J{LAST})'),
    (8, '5', '標準偏差（分散の√）\nStandard deviation (√variance)', '=SQRT(N7)'),
    (9, '6', '標準偏差（関数で）\nStandard deviation (function)', f'=_xlfn.STDEV.P(H2:H{LAST})'),
]

def build(answer):
    wb = Workbook()
    rd = wb.active; rd.title = 'はじめに'
    ws = wb.create_sheet('data')
    # --- read me ---
    lines = [
        ('キッチンカー 1年分の記録（第1章 Excel練習）', f_t),
        ('Kitchen car: one year of records (Chapter 1 Excel practice)', f_b),
        ('', f_n),
        ('・「data」シートの 1行 = 1日 です（365日）。profit は1日の利益（千円）です。', f_n),
        ('  One row of the "data" sheet = one day (365 days). profit = profit of the day (thousand yen).', f_n),
        ('・黄色のセルに、= から始まる式を書きます。灰色のセル（練習1）は、書き方の例です。', f_n),
        ('  Write formulas starting with = in the yellow cells. The grey cell (task 1) is an example.', f_n),
        ('・やり方は、サイトのレッスン「Excelでやってみよう」を見てください。答えもサイトで確かめられます。', f_n),
        ('  For the steps, see the lesson "Try it in Excel" on the website. You can also check your answers there.', f_n),
        ('  https://tomo0916.github.io/ds/stats/#1-6', f_n),
        ('', f_n),
        ('列 / Columns', f_b),
    ]
    cols = [('day', '日（1〜365） / day of the year'), ('month', '月 / month'), ('weekday', '曜日 / day of the week'),
            ('day_type', '平日 weekday・週末 weekend'), ('location', '場所 office・campus・park'), ('weather', '実際の天気 sun・cloud・rain / actual weather'),
            ('temp', '実際の気温（℃） / actual temperature'), ('profit', '1日の利益（千円） / profit of the day (thousand yen)')]
    for i, (t, f) in enumerate(lines, 1):
        c = rd.cell(i, 1, t); c.font = f
    for j, (k, v) in enumerate(cols):
        r = len(lines) + 1 + j
        rd.cell(r, 1, f'{chr(65 + j)}  {k}').font = Font(name=F, bold=True); rd.cell(r, 2, v).font = f_n
    r = len(lines) + len(cols) + 2
    rd.cell(r, 1, 'データ：キッチンカー経営シミュレーションの過去データ（https://tomo0916.github.io/ds/sim/kitchencar/）').font = f_s
    rd.column_dimensions['A'].width = 16; rd.column_dimensions['B'].width = 70

    # --- data ---
    head = ['day', 'month', 'weekday', 'day_type', 'location', 'weather', 'temp', 'profit', 'deviation\n偏差', 'deviation²\n偏差の2乗']
    for j, t in enumerate(head, 1):
        c = ws.cell(1, j, t); c.font = f_b; c.fill = HEAD; c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True); c.border = BOX
    for i, d in enumerate(DAYS, 2):
        row = [d['day'], d['month'], d['wd'], 'weekend' if d['wd'] in ('Sat', 'Sun') else 'weekday', d['loc'], d['w'], d['temp'], round(d['profit'], 2)]
        for j, v in enumerate(row, 1):
            c = ws.cell(i, j, v); c.font = f_n
        ws.cell(i, 8).number_format = '0.00'
        for j in (9, 10):
            c = ws.cell(i, j); c.fill = YEL; c.font = f_n; c.number_format = '0.00'
        if answer:
            ws.cell(i, 9, f'=H{i}-$N$3'); ws.cell(i, 10, f'=I{i}^2')
    ws.row_dimensions[1].height = 30
    for col, w in zip('ABCDEFGHIJ', [6, 7, 9, 10, 10, 9, 7, 9, 11, 12]):
        ws.column_dimensions[col].width = w
    ws.freeze_panes = 'A2'

    # --- task panel ---
    for j, t in zip((12, 13, 14), ('練習\nTask', 'やること / What to find', '答え（式）\nAnswer')):
        c = ws.cell(1, j, t); c.font = f_b; c.fill = HEAD; c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True); c.border = BOX
    for r, no, text, fml in TASKS:
        ws.cell(r, 12, no).alignment = Alignment(horizontal='center', vertical='center')
        c = ws.cell(r, 13, text); c.alignment = WRAP; c.font = f_n
        a = ws.cell(r, 14); a.border = BOX; a.font = f_n; a.number_format = '0.0' if no != '1' and r != 5 else '0'
        if no == '1':
            a.value = fml; a.fill = EX; a.font = f_ex
            a.comment = Comment('例：このように = から始まる式を書きます。\nExample: write a formula that starts with =.', 'DS')
        else:
            a.fill = YEL
            if answer: a.value = fml
        for j in (12, 13): ws.cell(r, j).border = BOX
        ws.row_dimensions[r].height = 30
    ws.cell(6, 14).number_format = '0.00'

    ws.cell(FT - 2, 12, '7  度数分布表（利益）/ Frequency table of profit').font = f_b
    for j, t in zip((12, 13, 14), ('以上\nfrom', '未満\nless than', '日数\ndays')):
        c = ws.cell(FT - 1, j, t); c.font = f_b; c.fill = HEAD; c.alignment = Alignment(horizontal='center', wrap_text=True); c.border = BOX
    for k, lo in enumerate(BINS):
        r = FT + k
        ws.cell(r, 12, lo).border = BOX; ws.cell(r, 13, lo + 5).border = BOX
        c = ws.cell(r, 14); c.fill = YEL; c.border = BOX
        if answer: c.value = f'=COUNTIFS({H},">="&L{r},{H},"<"&M{r})'
    fe = FT + len(BINS) - 1
    ws.cell(fe + 1, 13, '合計 total').font = f_b
    if answer: ws.cell(fe + 1, 14, f'=SUM(N{FT}:N{fe})').font = f_b

    ws.cell(CT - 2, 12, '8  グループごとの平均（千円）/ Mean profit by group').font = f_b
    for j, t in zip((12, 13, 14), ('location', 'weekday', 'weekend')):
        c = ws.cell(CT - 1, j, t); c.font = f_b; c.fill = HEAD; c.alignment = Alignment(horizontal='center'); c.border = BOX
    for k, loc in enumerate(['office', 'campus', 'park']):
        r = CT + k
        c = ws.cell(r, 12, loc); c.font = f_b; c.border = BOX
        for j, col in ((13, 'M'), (14, 'N')):
            c = ws.cell(r, j); c.fill = YEL; c.border = BOX; c.number_format = '0.0'
            if answer: c.value = f'=AVERAGEIFS({H},{E},$L{r},{Dc},{col}${CT - 1})'
    ws.cell(CT + 4, 12, '9  チャレンジ：E列とH列を選んで「挿入」→「統計グラフ」→「箱ひげ図」').font = f_n
    ws.cell(CT + 5, 12, '   Challenge: select columns E and H → Insert → Statistic chart → Box and Whisker').font = f_s
    ws.cell(CT + 7, 12, '黄色のセル = 式を書くところ / Yellow cells = write a formula here').font = f_s
    ws.cell(CT + 7, 12).fill = YEL
    ws.column_dimensions['K'].width = 2; ws.column_dimensions['L'].width = 9; ws.column_dimensions['M'].width = 34; ws.column_dimensions['N'].width = 13

    if answer:
        ch = BarChart(); ch.type = 'col'; ch.gapWidth = 0; ch.title = '利益のヒストグラム / Histogram of profit'
        ch.y_axis.title = '日数 days'; ch.x_axis.title = '利益（千円）/ profit (thousand yen)'
        ch.add_data(Reference(ws, min_col=14, min_row=FT - 1, max_row=fe), titles_from_data=True)
        ch.set_categories(Reference(ws, min_col=12, min_row=FT, max_row=fe))
        ch.legend = None; ch.roundedCorners = False; ch.x_axis.delete = False; ch.y_axis.delete = False
        ch.title.overlay = False; ch.x_axis.title.overlay = False; ch.y_axis.title.overlay = False
        ch.width = 18; ch.height = 9
        ws.add_chart(ch, 'P11')
        ws.cell(1, 16, '先生用：解答（式入り）/ Teacher: answers with formulas').font = Font(name=F, bold=True, color='C00000')
    wb.active = 1
    return wb

def main():
    (ROOT / 'stats/excel').mkdir(exist_ok=True); (HERE / 'out').mkdir(exist_ok=True)
    p1 = ROOT / 'stats/excel/ch1_kitchencar.xlsx'; build(False).save(p1)
    p2 = HERE / 'out/第1章_Excel練習_解答.xlsx'; build(True).save(p2)
    v = [round(d['profit'], 2) for d in DAYS]
    def g(loc, t): return [round(d['profit'], 2) for d in DAYS if d['loc'] == loc and ((d['wd'] in ('Sat', 'Sun')) == (t == 'weekend'))]
    ans = {'n': len(v), 'mean': st.mean(v), 'median': st.median(v), 'loss': sum(x < 0 for x in v), 'sd': st.pstdev(v),
           'bin15': sum(15 <= x < 20 for x in v), 'best': max(st.mean(g(l, t)) for l in ('office', 'campus', 'park') for t in ('weekday', 'weekend'))}
    print(p1, p2, json.dumps(ans), sep='\n')

if __name__ == '__main__':
    main()
