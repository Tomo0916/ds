"""講座「たくさんの数を、2つにまとめる」（主成分分析）で使うデータを作る。
使い方：python3 tools/cs_pca.py   （numpy、scikit-learn が必要）
データ：scikit-learn に入っている手書き数字 1,797文字（UCI Optical Recognition of Handwritten Digits、Alpaydin & Kaynak、CC BY 4.0）
出力：cs/js/w/pca-data.js  m=平均の絵、c=軸40本（int8、1本ごとの倍率 s）、v=残る情報の割合、d=見本の数字、p=地図の点"""
import os, json, base64; import numpy as np
from sklearn.datasets import load_digits
d = load_digits(); X, y = d.data, d.target; m = X.mean(0); U, S, V = np.linalg.svd(X - m, full_matrices=False)
V *= np.sign(V[np.arange(64), np.abs(V).argmax(1)])[:, None]; K = 40; C = V[:K]; s = np.abs(C).max(1) / 127; Q = np.round(C / s[:, None]).astype(np.int8); C2 = Q * s[:, None]
r = np.random.default_rng(3); ids = [int(r.choice(np.where(y == k)[0])) for k in range(10)]; img = X[ids].astype(np.uint8); img = img.reshape(-1); P = (X - m) @ V.T
pick = np.sort(np.concatenate([r.choice(np.where(y == k)[0], 30, replace=False) for k in range(10)])); r.shuffle(pick)
b = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
out = {'m': [round(float(v), 2) for v in m], 's': [round(float(v), 6) for v in s], 'c': b(Q), 'v': [round(float(v), 4) for v in (S ** 2).cumsum() / (S ** 2).sum()], 'd': b(img), 'p': [[int(y[i])] + [round(float(P[i, j]), 1) for j in (0, 1, 38, 39)] for i in pick]}
js = '/* tools/cs_pca.py が作ったデータ。手で直さない（手書き数字：UCI Optical Recognition of Handwritten Digits、CC BY 4.0） */\nwindow.CS.pcaData = ' + json.dumps(out, separators=(',', ':')) + ';\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cs/js/w/pca-data.js'), 'w', encoding='utf8').write(js); print(len(js), 'バイト', (out['v'][1], out['v'][9], out['v'][20]))
for k in (2, 5, 10, 20, 40):
    E = np.abs((P[:, :k] @ V[:k] + m) - X).mean(); from sklearn.neighbors import KNeighborsClassifier as N; from sklearn.model_selection import cross_val_score as cv; print(k, 'ずれ', round(E, 2), '近い5つで当てる', round(cv(N(5), P[:, :k], y, cv=5).mean(), 3))
print(64, round(cv(N(5), X, y, cv=5).mean(), 3))
