"""Automatic furigana for easy-Japanese HTML."""
import re, fugashi, jaconv
from bs4 import BeautifulSoup, NavigableString

TAG = fugashi.Tagger()
KANJI = r'[一-鿿々〆]'
# Terms read as one unit (longest first)
TERMS = {
 '母平均':'ぼへいきん','母集団':'ぼしゅうだん','標本平均':'ひょうほんへいきん','標本':'ひょうほん',
 '標準偏差':'ひょうじゅんへんさ','標準誤差':'ひょうじゅんごさ','信頼区間':'しんらいくかん','区間推定':'くかんすいてdel',
 '点推定':'てんすいてい','自由度':'じゆうど','正規分布':'せいきぶんぷ','分布表':'ぶんぷひょう','両側':'りょうがわ','片側':'かたがわ',
 '有意水準':'ゆういすいじゅん','帰無仮説':'きむかせつ','対立仮説':'たいりつかせつ','相関係数':'そうかんけいすう',
 '回帰直線':'かいきちょくせん','回帰式':'かいきしき','重回帰':'じゅうかいき','最小二乗法':'さいしょうにじょうほう','決定係数':'けっていけいすう',
 '残差':'ざんさ','外挿':'がいそう','期待度数':'きたいどすう','観測度数':'かんそくどすう','中央値':'ちゅうおうち',
 '最頻値':'さいひんち','四分位数':'しぶんいすう','四分位範囲':'しぶんいはんい','第1四分位数':'だいいちしぶんいすう','第3四分位数':'だいさんしぶんいすう',
 '箱ひげ図':'はこひげず','度数分布表':'どすうぶんぷひょう','相対度数':'そうたいどすう','度数':'どすう','階級':'かいきゅう',
 '条件付き確率':'じょうけんつきかくりつ','中心極限定理':'ちゅうしんきょくげんていり','無作為抽出':'むさくいちゅうしゅつ',
 '質的変数':'しつてきへんすう','量的変数':'りょうてきへんすう','交互作用':'こうごさよう','打ち切り':'うちきり',
 '標準化':'ひょうじゅんか','偏差':'へんさ','分散':'ぶんさん','散布図':'さんぷず','平均値':'へいきんち','平均':'へいきん',
 '推定':'すいてい','検定':'けんてい','仮説':'かせつ','有意':'ゆうい','変数':'へんすう','利益':'りえき','黒字':'くろじ','赤字':'あかじ',
 '週末':'しゅうまつ','平日':'へいじつ','出店':'しゅってん','販売数':'はんばいすう','仕込み':'しこみ','売り切れ':'うりきれ',
 '降水確率':'こうすいかくりつ','予報':'よほう','気温':'きおん','千円':'せんえん','万円':'まんえん','第一種':'だいいっしゅ','第二種':'だいにしゅ',
 '過誤':'かご','誤り':'あやまり','一行':'いちぎょう','上側':'うえがわ','下側':'したがわ',
 '何回':'なんかい','何日':'なんにち','何個':'なんこ','何倍':'なんばい','今日':'きょう','明日':'あした','1人':'ひとり','2人':'ふたり',
 '答え':'こたえ','解き方':'ときかた',
 '大当たり':'おおあたり','数の':'かずの','数を数':'かずをかぞ','の数':'のかず','売れた数':'うれたかず','日数':'にっすう','公式':'こうしき','日本語':'にほんご','私たち':'わたしたち','言う':'いう','代表値':'だいひょうち','基準値':'きじゅんち','練習問題':'れんしゅうもんだい','問題':'もんだい','発表':'はっぴょう','値段':'ねだん','場所':'ばしょ','天気':'てんき','曜日':'ようび','街':'がい','公園':'こうえん','大学':'だいがく',
 '一番':'いちばん','一つ':'ひとつ','二つ':'ふたつ','三つ':'みっつ','全部':'ぜんぶ','部分':'ぶぶん','本当':'ほんとう',
 '散らばり':'ちらばり','重なり':'かさなり','偏り':'かたより','2乗':'にじょう','乗':'じょう','√':'√',
}
TERMS['区間推定']='くかんすいてい'
SINGLE = {'表':'ひょう','図':'ず','行':'ぎょう','列':'れつ','問':'とい','値':'あたい','式':'しき','差':'さ','和':'わ','積':'せき','節':'せつ','杯':'はい','日':'ひ'}
SINGLE_NEXT = set('をのにがはともで、。）」・ ）（ ')
DAYS = {1:'ついたち',2:'ふつか',3:'みっか',4:'よっか',5:'いつか',6:'むいか',7:'なのか',8:'ようか',9:'ここのか',10:'とおか',14:'じゅうよっか',20:'はつか',24:'にじゅうよっか'}
seen = {}

def ruby(base, rd):
    seen.setdefault(base, set()).add(rd)
    return f'<ruby>{base}<rt>{rd}</rt></ruby>'

def align(surface, kana):
    """Put ruby only on kanji runs, using kana segments as anchors."""
    if not re.search(KANJI, surface) or not kana: return surface
    kana = jaconv.kata2hira(kana)
    parts = re.findall(r'(' + KANJI + r'+|[^一-鿿々〆]+)', surface)
    pat = ''.join('(.+?)' if re.match(KANJI, p) else re.escape(jaconv.kata2hira(p)) for p in parts)
    m = re.fullmatch(pat, kana)
    if not m:
        return ruby(surface, kana) if all(re.match(KANJI, c) for c in surface) else surface
    out, gi = '', 0
    for p in parts:
        if re.match(KANJI, p):
            gi += 1; out += ruby(p, m.group(gi))
        else: out += p
    return out

def tokenize(text):
    out = []
    i = 0
    keys = sorted(TERMS, key=len, reverse=True)
    buf = ''
    while i < len(text):
        # explicit {base|reading}
        m = re.match(r'\{([^{}|]+)\|([^{}|]+)\}', text[i:])
        if m:
            if buf: out.append(('raw', buf)); buf = ''
            out.append(('ruby', ruby(m.group(1), m.group(2)))); i += m.end(); continue
        # number + counter
        m = re.match(r'(\d+)(日間|日分|日目|日|本|人|回|個|倍|枚|杯|位|章|節|月)', text[i:])
        if m:
            if buf: out.append(('raw', buf)); buf = ''
            n, c = int(m.group(1)), m.group(2)
            if c.startswith('日'):
                tail = c[1:]
                if n in DAYS and n != 1:
                    s = ruby(f'{n}日', DAYS[n])
                else:
                    s = m.group(1) + ruby('日', 'にち')
                if tail == '間': s += ruby('間', 'かん')
                if tail == '分': s += ruby('分', 'ぶん')
                if tail == '目': s += ruby('目', 'め')
                out.append(('ruby', s)); i += m.end(); continue
            out.append(('raw', m.group(1)))
            if False: pass
            elif c == '本':
                out.append(('ruby', ruby('本', 'ぽん' if n % 10 in (1, 6, 8) or n % 10 == 0 else 'ぼん' if n % 10 == 3 else 'ほん')))
            elif c == '人':
                out.append(('ruby', ruby('人', 'にん')))
            else:
                rd = {'回':'かい','個':'こ','倍':'ばい','枚':'まい','杯':'はい','位':'い','章':'しょう','節':'せつ','月':'がつ'}[c]
                if c == '杯' and n % 10 in (1, 6, 8, 0): rd = 'ぱい'
                if c == '杯' and n % 10 == 3: rd = 'ばい'
                out.append(('ruby', ruby(c, rd)))
            i += m.end(); continue
        ch = text[i]
        if ch in SINGLE and (i == 0 or not re.match(KANJI, text[i-1])) and (i + 1 == len(text) or text[i+1] in SINGLE_NEXT or text[i+1].isdigit()):
            if buf: out.append(('raw', buf)); buf = ''
            out.append(('ruby', ruby(ch, 'ち' if ch == '値' and i > 0 and text[i-1] in 'pP' else SINGLE[ch]))); i += 1; continue
        hit = next((k for k in keys if text.startswith(k, i)), None)
        if hit and re.search(KANJI, hit):
            if buf: out.append(('raw', buf)); buf = ''
            out.append(('ruby', align(hit, TERMS[hit]))); i += len(hit); continue
        buf += text[i]; i += 1
    if buf: out.append(('raw', buf))
    res = ''
    for kind, s in out:
        if kind == 'ruby': res += s
        else:
            for w in TAG(s):
                res += align(w.surface, w.feature.kana) if re.search(KANJI, w.surface) else w.surface
            # fugashi drops spaces: keep them
            if s.endswith(' '): res += ' '
    return res

def keep_spaces(text):
    # fugashi drops whitespace; process space-separated chunks
    return ''.join(tokenize(p) if p.strip() else p for p in re.split(r'(\s+)', text))

def rubify(html):
    soup = BeautifulSoup(html, 'html.parser')
    skip = {'script', 'style', 'svg', 'rt', 'ruby', 'code', 'pre'}
    for node in list(soup.find_all(string=True)):
        if not isinstance(node, NavigableString) or not node.strip(): continue
        if any(p.name in skip or (p.get('class') and set(p.get('class')) & {'m', 'noruby'}) for p in node.parents if p.name):
            continue
        if not re.search(KANJI + r'|\{', node): continue
        node.replace_with(BeautifulSoup(keep_spaces(str(node)), 'html.parser'))
    return str(soup)
