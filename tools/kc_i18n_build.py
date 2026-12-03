"""Build sim/kitchencar/i18n/<lang>.json from a flat "key = text" translation file.
Usage: python3 tools/kc_i18n_build.py <lang> <file.txt>
- The structure (and key list) comes from en.json; every English key must be translated,
  except purely symbolic strings, which are copied from English.
- Checks that placeholders ({d}, {y}, ...) and <b> tags match the English string exactly."""
import json, re, sys
from collections import Counter
lang, src = sys.argv[1], sys.argv[2]
base = "sim/kitchencar/i18n/"
en = json.load(open(base + "en.json"))
COPY = {"yen", "tempC", "unitPcs", "v_sql", "badges.cash100k.n", "badges.cash500k.n", "badges.cash1m.n"}
tr = {}
for i, line in enumerate(open(src, encoding="utf-8"), 1):
    line = line.rstrip("\n")
    if not line.strip() or line.lstrip().startswith("#"): continue
    if " = " not in line: sys.exit(f"line {i}: no ' = ' → {line[:60]}")
    k, v = line.split(" = ", 1)
    if k in tr: sys.exit(f"line {i}: duplicate key {k}")
    tr[k.strip()] = v.strip()
ph = lambda s: Counter(re.findall(r"\{[a-z]+\}", s))
tags = lambda s: Counter(re.findall(r"</?b>", s))
errs, used = [], set()
def build(o, path):
    if isinstance(o, dict): return {k: build(v, path + [k]) for k, v in o.items()}
    if isinstance(o, list): return [build(v, path + [str(i)]) for i, v in enumerate(o)]
    key = ".".join(path[1:])
    if key in tr:
        used.add(key); v = tr[key]
        if ph(v) != ph(o): errs.append(f"{key}: placeholders {dict(ph(v))} ≠ en {dict(ph(o))}")
        if tags(v) != tags(o): errs.append(f"{key}: <b> tags differ")
        return v
    if key in COPY: return o
    errs.append(f"{key}: missing"); return o
out = build(en, [])
extra = set(tr) - used
for k in sorted(extra): errs.append(f"{k}: not an English key")
if errs: print("\n".join(errs)); sys.exit(f"{lang}: {len(errs)} problem(s) — nothing written")
json.dump(out, open(base + lang + ".json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
open(base + lang + ".json", "a").write("\n")
print(f"{lang}: OK, {len(used)} strings translated")
