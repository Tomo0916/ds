"""技術の紹介「意味の検索」で使う、言葉のベクトルを作る。cs/text/ja の全記事の文章だけから計算する。
使い方：python3 tools/cs_embed.py   （numpy、janome、scikit-learn が必要）
出力：cs/js/w/embed-data.js（言葉、32個ずつの数、記事のベクトル、地図の場所）
手順：段落の中で近くに出てくる回数を数える → PPMI（たまたまより多く出会う度合い）→ 特異値分解で32個の数に縮める"""
import re, json, glob, os, math, base64, collections
import numpy as np
from janome.tokenizer import Tokenizer
from sklearn.manifold import TSNE

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cs')
STOP = set('する なる ある できる いる ない いう 出る 見る 入れる 使う わかる 変わる 全部 いちばん いま よい とき こと 場合 方法 ここ とても 次 前 人 何 くる 来る 多い 少ない 同じ 書く 押す 選ぶ 体験 課題 task title lead aria cap note deep 始める 進める くらべる 確かめる 試す 考える 作る 変える 決める 答え 後 中 上 下 ほう ほか それぞれ 自分 もと つける れい さくい いく とる こう かえる 目 点 数 十分 途中 スマート フォン note 量子'.split())
tk, KEEP = Tokenizer(), ('名詞', '動詞', '形容詞')

def words(s):
    r = []
    for t in tk.tokenize(s):
        a, b = t.part_of_speech.split(',')[:2]; w = t.base_form if t.base_form != '*' else t.surface
        if a in KEEP and b not in ('数', '非自立', '代名詞', '接尾') and re.search(r'\w', w) and w not in STOP and not re.fullmatch(r'[A-Za-z]|\d+|[ぁ-ん]{1,2}|[^ぁ-んァ-ヶ一-龥ーA-Za-z0-9]+', w): r.append(w)
    return r

docs = {}
for f in sorted(glob.glob(ROOT + '/text/ja/*.txt')):
    i = os.path.basename(f)[:-4]
    if i == 'embed': continue
    s = open(f, encoding='utf8').read(); s = re.sub(r':::(code|out|src|more)[\s\S]*?\n:::', '', s); s = re.sub(r'\[\[\w+\|([^\]]+)\]\]', r'\1', s); s = re.sub(r'\]\([^)]*\)|(?m:^\w+: )|\{\w+\}', '', s)
    docs[i] = [p for p in (words(p) for p in re.split(r'\n\s*\n|\n(?=- |\d\. |\* |! )', s)) if len(p) > 2]
P = [p for d in docs.values() for p in d]; cnt = collections.Counter(w for p in P for w in set(p)); V = [w for w, n in cnt.most_common() if n >= 5][:1500]; ix = {w: i for i, w in enumerate(V)}
C = np.zeros((len(V), len(V)))
for p in P:
    s = [ix[w] for w in p if w in ix]
    for i in range(len(s)):
        for j in range(max(0, i - 10), min(len(s), i + 11)):
            if s[i] != s[j]: C[s[i], s[j]] += 1
r = C.sum(1); q = r ** .75 / (r ** .75).sum(); M = np.zeros_like(C); nz = C > 0; M[nz] = np.maximum(0, np.log(C[nz] / np.outer(r, q)[nz])); K = 32
U, S, _ = np.linalg.svd(M); E = U[:, :K] * np.sqrt(S[:K]); E /= np.linalg.norm(E, axis=1, keepdims=True)
idf = np.array([math.log(len(P) / cnt[w]) for w in V]); ids = list(docs); D = np.array([sum((idf[ix[w]] * E[ix[w]] for p in docs[i] for w in p if w in ix), np.zeros(K)) for i in ids]); D /= np.linalg.norm(D, axis=1, keepdims=True); mu = D.mean(0); D -= mu; D /= np.linalg.norm(D, axis=1, keepdims=True)
has = [''.join(sorted({chr(0x4e00 + ix[w]) for p in docs[i] for w in p if w in ix})) for i in ids]
MAP = [w for w in '写真 JPEG 動画 画質 圧縮 ZIP 音 雑音 聞こえる 波 電子 電圧 絶縁 SSD 電源 キャッシュ メモリ 番地 プロセス スレッド ロック デッドロック 木 根 葉 枝 道 町 地図 交差点 最短 衛星 電波 GPS 時計 地球 光 鏡 絵 コミット ブランチ ファイル フォルダ 将棋 チェス 索引 会員 ログ COMMIT 検索 ページ 重み 学習 トークン 漢字 文字 語彙 サーバー ブラウザ 命令 CPU GPU レジスタ コンパイラ 翻訳 回路 スイッチ ヒープ 再帰'.split() if w in ix]
xy = TSNE(2, perplexity=8, metric='cosine', init='random', random_state=4, max_iter=3000).fit_transform(E[[ix[w] for w in MAP]]); xy = (xy - xy.min(0)) / (xy.max(0) - xy.min(0))
wd = np.array([sum(8 if ord(c) < 256 else 14 for c in w) + 18 for w in MAP]) / 632
for _ in range(4000):                                   # 重なった札を、少しずつ離す
    moved = False
    for i in range(len(MAP)):
        for j in range(i):
            dx, dy = xy[i] - xy[j]; ox, oy = (wd[i] + wd[j]) / 2 - abs(dx), 29 / 426 - abs(dy)
            if ox > 0 and oy > 0:
                moved = True
                if ox * 1.5 < oy: xy[i, 0] += (ox / 2 + 1e-3) * (1 if dx > 0 else -1); xy[j, 0] -= (ox / 2 + 1e-3) * (1 if dx > 0 else -1)
                else: xy[i, 1] += (oy / 2 + 1e-3) * (1 if dy > 0 else -1); xy[j, 1] -= (oy / 2 + 1e-3) * (1 if dy > 0 else -1)
        xy[i] = np.clip(xy[i], [wd[i] / 2 - .06, 0], [1.06 - wd[i] / 2, 1])
    if not moved: break
b64 = lambda a: base64.b64encode(np.clip(np.round(a * 127), -127, 127).astype(np.int8).tobytes()).decode()
out = {'k': K, 'paras': len(P), 'v': V, 'e': b64(E), 'idf': [round(float(x), 2) for x in idf], 'mu': [round(float(x), 4) for x in mu], 'ids': ids, 'd': b64(D), 'has': has, 'map': [[w, round(float(x), 3), round(float(y), 3)] for w, (x, y) in zip(MAP, xy)]}
js = '/* tools/cs_embed.py が作ったデータ。手で直さない */\nwindow.CS.embedData = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(ROOT + '/js/w/embed-data.js', 'w', encoding='utf8').write(js); print(len(V), '語', len(ids), '記事', len(P), '段落', len(js.encode()), 'バイト', len(MAP))
if __name__ == '__main__':
    nn = lambda w, n=7: [(V[i], round(float((E @ E[ix[w]])[i]), 2)) for i in np.argsort(-(E @ E[ix[w]]))[1:n + 1]]
    for w in '写真 音 道 電子 ロック 将棋 索引 コミット 重み 大きい 速い 暗号 店'.split():
        if w in ix: print(w, nn(w))
    for a, b in [('大きい', '小さい'), ('速い', '遅い'), ('長い', '短い')]: print(a, b, round(float(E[ix[a]] @ E[ix[b]]), 2))
