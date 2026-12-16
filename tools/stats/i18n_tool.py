"""Translation helper. `python3 i18n_tool.py dump` writes ja strings (one per line) to tools/stats/src_ja.txt.
`python3 i18n_tool.py build <lang> <file>` reads translated lines (same order) and writes stats/i18n/<lang>.json."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'stats', 'i18n')
KEEP = {'t', 'id', 'w', 'a', 'tol', 'min', 'fig', 'ans', 'xl', 'file', 'set'}
def walk(o, f, path=()):
    if isinstance(o, dict): return {k: (v if k in KEEP and not (k == 'min' and isinstance(v, str)) else walk(v, f, path + (k,))) for k, v in o.items()}
    if isinstance(o, list): return [walk(x, f, path + (i,)) for i, x in enumerate(o)]
    return f(o) if isinstance(o, str) and o.strip() else o
src = json.load(open(os.path.join(OUT, 'ja.json')))
if sys.argv[1] == 'dump':
    lines = []; walk(src, lambda s: lines.append(s) or s)
    open(os.path.join(HERE, 'src_ja.txt'), 'w').write('\n'.join(lines) + '\n'); print(len(lines), 'strings')
else:
    lang, fn = sys.argv[2], sys.argv[3]
    tr = [l for l in open(fn).read().split('\n') if l.strip()]
    n = [0]; total = []; walk(src, lambda s: total.append(s) or s)
    assert len(tr) == len(total), f'{len(tr)} lines, expected {len(total)}'
    def f(s): v = tr[n[0]]; n[0] += 1; return v
    json.dump(walk(src, f), open(os.path.join(OUT, f'{lang}.json'), 'w'), ensure_ascii=False, indent=1); print('wrote', lang)
