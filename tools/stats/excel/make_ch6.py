"""第6章「Excelでやってみよう」（カイ二乗検定・分散分析）の練習ファイルと解答ファイルを作る。

    python3 tools/stats/excel/make_ch6.py
出力:
    stats/excel/ch6_kitchencar.xlsx                 生徒用
    tools/stats/excel/out/第6章_Excel練習_解答.xlsx   先生用（式入り）
セルの位置を変えたら、tools/stats/build_text.py のレッスン（6-4）の式も直すこと。
"""
import json, subprocess
from pathlib import Path
from openpyxl import Workbook
from openpyxl.comments import Comment
from make_ch23 import head, readme, legend, f_n, f_b, f_s, f_ex, YEL, EX, BOX, CEN, WRAP

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
JS = """global.window=global; require(process.argv[1]); const r=KC.pastRows(); const d={};
for(const x of r){const k=x[0]; d[k]=d[k]||{day:k,wd:x[2],loc:x[3],w:x[6],rev:0,fc:0,rent:+x[17],it:{}}; d[k].rev+=+x[15]; d[k].fc+=+x[16]; d[k].it[x[9]]=+x[12];}
console.log(JSON.stringify(Object.values(d).map(o=>({...o,profit:Math.round((o.rev-o.fc-o.rent)/10)/100}))));"""
DAYS = json.loads(subprocess.run(['node', '-e', JS, str(ROOT / 'sim/kitchencar/model.js')], capture_output=True, text=True, check=True).stdout)
ITEMS = ['curry', 'lemonade', 'crepe']
for d in DAYS:
    m = max(d['it'][k] for k in ITEMS); w = [k for k in ITEMS if d['it'][k] == m]
    d['top'] = w[0] if len(w) == 1 else ''
TOP = [d for d in DAYS if d['top']]                       # 344 days (21 days with a tie are left out)
WE = lambda d: d['wd'] in ('Sat', 'Sun')
PARK = [d for d in DAYS if d['loc'] == 'park' and not WE(d)]
OFFICE = [d for d in DAYS if d['loc'] == 'office' and not WE(d)]


def cell(ws, r, c, v=None, fmt=None, kind='', answer=False, font=None):
    """kind: '' plain, 'ex' grey example, 'yel' a cell for the student (formula only in the answer file)."""
    x = ws.cell(r, c); x.border = BOX; x.alignment = CEN; x.font = font or f_n
    if fmt: x.number_format = fmt
    if kind == 'ex':
        x.value = v; x.fill = EX; x.font = f_ex
        x.comment = Comment('例：このように = から始まる式を書きます。\nExample: write a formula that starts with =.', 'DS')
    elif kind == 'yel':
        x.fill = YEL
        if answer: x.value = v
    else:
        x.value = v
    return x


def anova_sheet(wb, name, days, answer, example):
    ws = wb.create_sheet(name)
    n = len(days); last = n + 1
    head(ws, 1, 1, ['weather', 'profit', 'group_mean\nグループの平均', '(x − group mean)²', '(group mean − all mean)²'])
    for i, d in enumerate(days, 2):
        ws.cell(i, 1, d['w']).font = f_n
        c = ws.cell(i, 2, d['profit']); c.font = f_n; c.number_format = '0.00'
        for j, f in ((3, f'=AVERAGEIF($A$2:$A${last},A{i},$B$2:$B${last})'), (4, f'=(B{i}-C{i})^2'), (5, f'=(C{i}-$H$6)^2')):
            x = ws.cell(i, j); x.number_format = '0.00'; x.font = f_n
            if i == 2 and example: x.value = f; x.fill = EX; x.font = f_ex
            else:
                x.fill = YEL
                if answer: x.value = f
    if example:
        ws.cell(2, 3).comment = Comment('例：C2〜E2 の式を、下の行までコピーします（フィルハンドルをダブルクリック）。\nExample: copy C2:E2 down to the last row.', 'DS')
    G = 7
    head(ws, 1, G, ['天気\nweather', '平均\nmean', '日数\nn'])
    for r, w in enumerate(['sun', 'cloud', 'rain'], 2):
        cell(ws, r, G, w, font=f_b)
        kind = 'ex' if (r == 2 and example) else 'yel'
        cell(ws, r, G + 1, f'=AVERAGEIF($A$2:$A${last},G{r},$B$2:$B${last})', '0.00', kind, answer)
        cell(ws, r, G + 2, f'=COUNTIF($A$2:$A${last},G{r})', '0', kind, answer)
    rows = [(6, '全体の平均\nmean of all days', f'=AVERAGE(B2:B{last})', '0.00'),
            (8, '群間平方和\nbetween-group sum of squares', f'=SUM(E2:E{last})', '0.0'),
            (9, '群内平方和\nwithin-group sum of squares', f'=SUM(D2:D{last})', '0.0'),
            (10, 'F値\nF-value', f'=(H8/2)/(H9/{n - 3})', '0.00'),
            (11, 'p値（F.DIST.RT）\np-value', f'=_xlfn.F.DIST.RT(H10,2,{n - 3})', '0.0000')]
    for r, lab, f, fmt in rows:
        x = cell(ws, r, G, lab); x.alignment = WRAP
        cell(ws, r, G + 1, f, fmt, 'yel', answer)
        ws.row_dimensions[r].height = 30
    legend(ws, 13, G)
    ws.cell(14, G, f'自由度：群間 2（グループ3つ − 1）、群内 {n - 3}（{n}日 − 3）/ degrees of freedom: 2 and {n - 3}').font = f_s
    ws.row_dimensions[1].height = 32; ws.freeze_panes = 'A2'
    for col, wd in zip('ABCDEFGHI', [9, 9, 13, 15, 19, 3, 26, 12, 8]): ws.column_dimensions[col].width = wd
    return ws


def ch6(answer):
    wb = Workbook()
    readme(wb, 'キッチンカー 表とグループの検定（第6章 Excel練習：カイ二乗検定・分散分析）', 'Kitchen car: tests for tables and groups (Chapter 6 Excel practice: chi-square test and ANOVA)',
           ['・「top」シート：1位の商品が1つに決まった344日の天気と1位の商品です（1位が同じ数だった21日はのぞいています）。',
            '  "top" sheet: weather and the best-selling item on 344 days (21 days with a tie are left out).',
            '・「park」シート：公園の平日81日の天気と利益。「office」シート：オフィス街の平日104日。',
            '  "park" sheet: weather and profit on 81 weekdays in the park. "office" sheet: 104 weekdays in the office district.',
            '・黄色のセルに式を書きます。灰色のセルは書き方の例です。', '  Write formulas in the yellow cells. The grey cells are examples.',
            '・やり方は、サイトのレッスン「Excelでやってみよう」（第6章）を見てください。', '  For the steps, see the lesson "Try it in Excel" (Chapter 6) on the website.'],
           [('top', [('A  day', '日（1〜365）'), ('B  weather', '天気 sun・cloud・rain'), ('C  top_item', 'その日いちばん売れた商品 curry・lemonade・crepe')]),
            ('park / office', [('A  weather', '天気'), ('B  profit', '1日の利益（千円）'), ('C〜E', 'ここに式を書く（分散分析の計算用）')])],
           'https://tomo0916.github.io/ds/stats/#6-4')

    # ---- cross table and chi-square ----
    ws = wb.create_sheet('top')
    head(ws, 1, 1, ['day', 'weather', 'top_item'])
    for i, d in enumerate(TOP, 2):
        for j, v in enumerate([d['day'], d['w'], d['top']], 1): ws.cell(i, j, v).font = f_n
    L = len(TOP) + 1                                   # 345
    B, C = f'$B$2:$B${L}', f'$C$2:$C${L}'
    ws.cell(1, 6, 'クロス集計表（観測度数）/ Cross table (observed counts)').font = f_b
    head(ws, 2, 6, ['天気 ＼ 1位\nweather \\ top', 'lemonade', 'other\n（ほか）', '合計\nTotal'])
    cnt = {('sun', 'lemonade'): f'=COUNTIFS({B},"sun",{C},"lemonade")', ('sun', 'other'): f'=COUNTIFS({B},"sun",{C},"<>lemonade")',
           ('not', 'lemonade'): f'=COUNTIFS({B},"<>sun",{C},"lemonade")', ('not', 'other'): f'=COUNTIFS({B},"<>sun",{C},"<>lemonade")'}
    for r, (w, lab) in ((3, ('sun', 'sun（晴れ）')), (4, ('not', 'not sun（晴れ以外）'))):
        cell(ws, r, 6, lab, font=f_b)
        for c, it in ((7, 'lemonade'), (8, 'other')):
            cell(ws, r, c, cnt[(w, it)], '0', 'ex' if (r, c) == (3, 7) else 'yel', answer)
        cell(ws, r, 9, f'=SUM(G{r}:H{r})', '0', 'yel', answer)
    cell(ws, 5, 6, '合計 Total', font=f_b)
    for c in 'GHI': cell(ws, 5, ' GHI'.index(c) + 6, f'=SUM({c}3:{c}4)', '0', 'yel', answer)

    ws.cell(7, 6, '期待度数（関係がないとき）/ Expected counts (if independent)').font = f_b
    head(ws, 8, 6, ['', 'lemonade', 'other'])
    for r, lab in ((9, 'sun'), (10, 'not sun')):
        cell(ws, r, 6, lab, font=f_b)
        for c in 'GH': cell(ws, r, ' GH'.index(c) + 6, f'=$I{r - 6}*{c}$5/$I$5', '0.0', 'yel', answer)

    ws.cell(12, 6, 'カイ二乗検定 / Chi-square test').font = f_b
    for r, lab, f, fmt in ((13, 'χ²', '=SUMPRODUCT((G3:H4-G9:H10)^2/G9:H10)', '0.00'),
                           (14, 'p値（CHISQ.DIST.RT）', '=_xlfn.CHISQ.DIST.RT(G13,1)', '0.0000'),
                           (15, 'p値（CHISQ.TEST）', '=_xlfn.CHISQ.TEST(G3:H4,G9:H10)', '0.0000')):
        cell(ws, r, 6, lab, font=f_b); cell(ws, r, 7, f, fmt, 'yel', answer)
    legend(ws, 17, 6)
    notes = ['練習1：H3・G4・H4 を COUNTIFS で数える（G3 が例）/ Task 1: count H3, G4 and H4 with COUNTIFS (G3 is an example)',
             '練習2：合計（I3〜I5、G5・H5）を SUM で出す / Task 2: totals with SUM',
             '練習3：期待度数 G9 ＝ 行の合計 × 列の合計 ÷ 全体（=$I3*G$5/$I$5）を H10 までコピー / Task 3: expected counts',
             '練習4：χ²（G13）を SUMPRODUCT で / Task 4: χ² with SUMPRODUCT',
             '練習5：p値（G14・G15）/ Task 5: p-values',
             '練習6〜8：「park」シート（分散分析）　練習9：「office」シート / Tasks 6–8: "park" sheet (ANOVA), task 9: "office" sheet']
    for i, t in enumerate(notes, 18): ws.cell(i, 6, t).font = f_s
    ws.row_dimensions[2].height = 32; ws.row_dimensions[8].height = 20; ws.freeze_panes = 'A2'
    for col, wd in zip('ABCDEFGHI', [6, 9, 10, 3, 3, 20, 12, 12, 10]): ws.column_dimensions[col].width = wd

    anova_sheet(wb, 'park', PARK, answer, True)
    anova_sheet(wb, 'office', OFFICE, answer, False)
    return wb


def main():
    (ROOT / 'stats/excel').mkdir(exist_ok=True); (HERE / 'out').mkdir(exist_ok=True)
    p1 = ROOT / 'stats/excel/ch6_kitchencar.xlsx'; ch6(False).save(p1)
    p2 = HERE / 'out/第6章_Excel練習_解答.xlsx'; ch6(True).save(p2)
    print(p1, p2, sep='\n')
    print('top days', len(TOP), 'park', len(PARK), 'office', len(OFFICE))


if __name__ == '__main__':
    main()
