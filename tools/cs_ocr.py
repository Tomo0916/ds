"""技術の紹介「手書き文字を読む」で使う、小さなニューラルネットワークを作る。
使い方：python3 tools/cs_ocr.py   （numpy、scikit-learn が必要）
データ：scikit-learn に入っている手書き数字 1,797文字（UCI Optical Recognition of Handwritten Digits、Alpaydin & Kaynak、CC BY 4.0）
出力：cs/js/w/ocr-data.js  a=数字を読む網、b=「切れはし」も見分ける網（切り分け用）、test=学習に使わなかった447文字の結果、img=その一部の画像"""
import os, json, base64, warnings; import numpy as np
from sklearn.datasets import load_digits
from sklearn.neural_network import MLPClassifier
warnings.filterwarnings('ignore'); d = load_digits(); y = d.target
def trim(I): n = np.where(I.sum(0) > .3)[0]; return I[:, n[0]:n[-1] + 1] if len(n) else I
def cen(I): t = trim(I)[:, :8]; O = np.zeros((8, 8)); o = (8 - t.shape[1]) // 2; O[:, o:o + t.shape[1]] = t; return O
X = np.array([cen(i / 16) for i in d.images]); Xt, yt, Xe, ye = X[:1350], y[:1350], X[1350:], y[1350:]
S = [Xt] + [.6 * Xt + .4 * np.roll(Xt, (dy, dx), (1, 2)) for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)]]; A = np.vstack(S); B = np.hstack([yt] * 5)
def bar(r):  # もとのデータの「1」は、頭や足のついた形が多い。ただの縦棒も「1」だと教えるため、計算で作った棒を足す
    x0 = 16 + r.uniform(-2, 2); k = r.uniform(-.12, .35); w = r.uniform(1.3, 2.4); I = np.zeros((32, 32)); yy, xx = np.mgrid[0:32, 0:32] + .5
    I[(np.abs(xx - x0 + k * (yy - 16)) < w) & (yy > 2) & (yy < 30)] = 1; return cen(I.reshape(8, 4, 8, 4).mean((1, 3)))
def join(ids, gap, XX):
    T = [trim(XX[i]) for i in ids]; C = np.zeros((8, sum(t.shape[1] for t in T) + gap * (len(T) - 1))); x = 0; cu = []
    for t in T: C[:, x:x + t.shape[1]] = np.maximum(C[:, x:x + t.shape[1]], t); cu.append((x, x + t.shape[1])); x += t.shape[1] + gap
    return C, cu
r = np.random.default_rng(9); q1 = np.random.default_rng(5); A = np.vstack([A, [bar(q1) for _ in range(300)]]); B = np.hstack([B, [1] * 300]); N, P, L = [], [], []
for _ in range(9000):
    ids = r.integers(0, len(Xt), 3); C, cu = join(ids, int(r.integers(-1, 2)), Xt); a = int(r.integers(0, C.shape[1] - 2)); b = a + int(r.integers(2, 9))
    if b > C.shape[1]: continue
    q = cen(C[:, a:b]); m = [k for k, (u, v) in enumerate(cu) if abs(u - a) <= 1 and abs(v - b) <= 1]
    if m: P.append(q); L.append(yt[ids[m[0]]])
    elif len(N) < 4500: N.append(q)
fit = lambda A, B, h, it: MLPClassifier((h,), alpha=3e-2, max_iter=it, random_state=1).fit(A.reshape(-1, 64), B)
def pack(m):
    o = {'h': m.coefs_[0].shape[1], 'k': m.coefs_[1].shape[1], 'w': []}; R = []
    for w in (m.coefs_[0], m.intercepts_[0], m.coefs_[1], m.intercepts_[1]):
        s = float(np.abs(w).max() / 127); q = np.round(w / s).astype(np.int8); o['w'].append([round(s, 6), base64.b64encode(q.tobytes()).decode()]); R.append(q * round(s, 6))
    return o, R
def pred(R, x): z = np.maximum(0, x @ R[0] + R[1]) @ R[2] + R[3]; e = np.exp(z - z.max(-1, keepdims=True)); return e / e.sum(-1, keepdims=True)
a, Ra = pack(fit(A, B, 28, 150)); b, Rb = pack(fit(np.vstack([A, P, N]), np.hstack([B, L, [10] * len(N)]), 40, 90))
p = pred(Ra, Xe.reshape(-1, 64)); g, c = p.argmax(1), p.max(1); bad = np.where(g != ye)[0]; good = np.where(g == ye)[0]
ids = list(bad) + sorted(r.choice(good, 130, replace=False)); im = np.round(Xe[ids].reshape(-1, 64) * 15).astype(np.uint8); im = (im[:, ::2] << 4 | im[:, 1::2])
out = {'a': a, 'b': b, 'test': [[int(u), int(v), round(float(w), 4)] for u, v, w in zip(ye, g, c)], 'ids': [int(i) for i in ids], 'bad': len(bad), 'img': base64.b64encode(im.tobytes()).decode()}
js = '/* tools/cs_ocr.py が作ったデータ。手で直さない（手書き数字：UCI Optical Recognition of Handwritten Digits、CC BY 4.0） */\nwindow.CS.ocrData = ' + json.dumps(out, separators=(',', ':')) + ';\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cs/js/w/ocr-data.js'), 'w', encoding='utf8').write(js)
print(len(js), 'バイト', '正解', (g == ye).mean().round(4), 'まちがい', len(bad)); [print(t, (c >= t).mean().round(3), int((g != ye)[c >= t].sum())) for t in (0, .5, .7, .9, .95, .99, .995, .999)]
