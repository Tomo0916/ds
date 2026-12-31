/* 技術の紹介「船のコンテナを、どう積むか」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const mk = (r, S, H, n) => { const o = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } const b = Array.from({ length: S }, () => []); for (const c of o) { let k; do k = Math.floor(r() * S); while (b[k].length >= H); b[k].push(c); } return b; };
  const clean = (b, nx) => { let go = 1; while (go) { go = 0; for (const c of b) if (c.length && c[c.length - 1] === nx) { c.pop(); nx++; go = 1; } } return nx; };
  /* いちばん少ない積みかえ：深さを1つずつふやして調べる */
  const best = (b0, H, n) => { const lb = b => { let k = 0; for (const c of b) { let m = 99; for (const v of c) { if (v > m) k++; m = Math.min(m, v); } } return k; }, go = (b, nx, left) => { if (nx > n) return true; if (lb(b) > left) return false; const f = b.findIndex(c => c.includes(nx)), v = b[f][b[f].length - 1]; let em = 0; for (let k = 0; k < b.length; k++) { if (k === f || b[k].length >= H) continue; if (!b[k].length) { if (em) continue; em = 1; } const c = b.map(x => x.slice()); c[f].pop(); c[k].push(v); const m = clean(c, nx); if (go(c, m, left - 1)) return true; } return false; }; const b = b0.map(x => x.slice()), nx = clean(b, 1); for (let d = lb(b); d < 20; d++) if (go(b, nx, d)) return d; return 20; };
  const rule = (b0, H, n, how, r) => { const b = b0.map(x => x.slice()); let nx = clean(b, 1), k = 0; while (nx <= n && k < 400) { const f = b.findIndex(c => c.includes(nx)), v = b[f][b[f].length - 1], ok = b.map((_, i) => i).filter(i => i !== f && b[i].length < H), mn = i => Math.min(999, ...b[i]); if (!ok.length) return NaN; let to; if (how === 'r') to = ok[Math.floor(r() * ok.length)]; else if (how === 'l') to = ok.reduce((a, i) => b[i].length < b[a].length ? i : a); else { const g = ok.filter(i => mn(i) > v); to = g.length ? g.reduce((a, i) => mn(i) < mn(a) ? i : a) : ok.reduce((a, i) => mn(i) > mn(a) ? i : a); } b[f].pop(); b[to].push(v); k++; nx = clean(b, nx); } return k; };
  window.CShb = { mk, best, rule, clean };

  add('hbmove', (el, t, api) => {
    const S = 4, H = 4, N = 10, SD = [39, 15, 36, 42, 24, 57]; let q = 0, b, nx, k, mn, u = 0; const view = h('div'); el.append(view); const init = () => { b = mk(rng(SD[q % SD.length] * 991 + 5), S, H, N); mn = best(b, H, N); k = 0; nx = clean(b, 1); };
    function draw() {
      const g = svg(480, 216, { 'data-fit': 1, 'aria-label': t('aria') }), end = nx > N, f = end ? -1 : b.findIndex(c => c.includes(nx)); for (let i = 0; i < S; i++) { const x = 22 + i * 112; g.append(line(x - 2, 194, x + 98, 194, 'lnk', { 'stroke-width': 4 })); for (let j = 0; j < H; j++) g.append(s('rect', { x, y: 154 - j * 42, width: 96, height: 38, rx: 3, class: 'fs', opacity: .12 })); b[i].forEach((c, j) => { const top = i === f && j === b[i].length - 1; g.append(s('rect', { x, y: 154 - j * 42, width: 96, height: 38, rx: 3, class: c === nx ? 'fa' : top ? 'bxr' : 'bxb' }), txt(x + 48, 179 - j * 42, c, 'm b', c === nx ? { style: 'fill:#fff' } : {})); }); g.append(txt(x + 48, 212, t('yama', { n: i + 1 }), 'm s')); }
      view.replaceChildren(g, h('div', { class: 'row' }, ...(end ? [btn(t('tsugi'), () => { q++; u = 1; init(); draw(); }, 'pri')] : b.map((c, i) => i === f ? null : btn(t('he', { n: i + 1 }), () => { u = 1; if (c.length >= H) return; c.push(b[f].pop()); k++; nx = clean(b, nx); draw(); }, '')).filter(Boolean)), btn(t('modosu'), () => { u = 1; init(); draw(); })), h('div', { class: 'read' }, rd(t('ugokashita'), t('kai', { n: k }), end ? (k === mn ? 'ok' : '') : ''), rd(t('saitan'), end ? t('kai', { n: mn }) : '？')), msg(end ? t(k === mn ? 's_saitan' : 's_owari') : t('s_ima', { n: nx, v: b[f][b[f].length - 1] }))); view.dataset.v = [q, k, nx, mn, b.map(c => c.join('.')).join('/')].join(); if (!u) return; if (end) { api.done(0); if (k === mn) api.done(1); }
    }
    init(); draw();
  });

  add('hbrule', (el, t, api) => {
    const memo = {}; let H = 4, u = 0; const view = h('div'), avg = (HH, m) => memo[HH + m] ??= (() => { const S = Math.round(24 / HH) + 1, n = 24; let a = 0; const R = rng(77 + HH), Q = rng(5); for (let i = 0; i < 300; i++) a += rule(mk(R, S, HH, n), HH, n, m, Q); return a / 300; })(); el.append(slider(t('takasa'), 2, 6, 1, H, v => t('dan', { n: v }), v => { H = +v; u = 1; draw(); }).el, view); let seen = new Set();
    function draw() {
      const V = ['r', 'l', 'm'].map(m => avg(H, m)), g = svg(480, 172, { 'data-fit': 1, 'aria-label': t('aria') }), W = Math.round(24 / H) + 1; V.forEach((v, i) => { const y = 14 + i * 42, w = Math.min(330, v / 56 * 330); g.append(txt(112, y + 20, t('r' + i), 'e s'), s('rect', { x: 120, y, width: Math.max(2, w), height: 28, rx: 4, class: ['fr', 'fs', 'fg'][i] }), txt(126 + w, y + 20, v.toFixed(1), 's b')); }); for (let i = 0; i < W; i++) g.append(s('rect', { x: 120 + i * 24, y: 144, width: 20, height: 18, rx: 2, class: 'bxb' })); g.append(txt(112, 158, t('hirosa'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('basho'), t('retsu', { n: W })), rd(t('yoi'), t('kai', { n: V[2].toFixed(1) }), 'ok')), msg(t(H <= 2 ? 's_hikui' : H >= 5 ? 's_takai' : 's_naka'))); view.dataset.v = [H, W, ...V.map(v => v.toFixed(1))].join(); if (!u) return; seen.add(H); if (seen.size >= 3) api.done(0); if (H === 6) api.done(1);
    }
    draw();
  });

  add('hbship', (el, t, api) => {
    const R = rng(4242), C = Array.from({ length: 24 }, (_, i) => ({ p: i % 3, w: 5 + Math.floor(R() * 25), o: R() })).sort((a, b) => a.o - b.o); let m = 'kita', u = 0; const view = h('div'), O = ['kita', 'minato', 'omoi', 'ryouhou']; el.append(pick(O.map(o => [o, t('o_' + o)]), m, v => { m = v; u = 1; draw(); }).el, view);
    const load = () => { const b = Array.from({ length: 6 }, () => []); if (m === 'ryouhou') { for (let p = 0; p < 3; p++) { const L = C.filter(c => c.p === p).sort((a, x) => x.w - a.w), cs = [[2, 3], [1, 4], [0, 5]][p]; L.forEach((c, i) => b[cs[i % 2]].push(c)); } return b; } const L = C.slice(); if (m === 'minato') L.sort((a, x) => x.p - a.p); if (m === 'omoi') L.sort((a, x) => x.w - a.w); L.forEach((c, i) => b[i % 6].push(c)); return b; };
    function draw() {
      const b = load(); let re = 0, M = 0, W = 0; b.forEach(c => c.forEach((v, j) => { M += v.w * (j + .5); W += v.w; if (c.slice(0, j).some(x => x.p < v.p)) re++; })); const cg = M / W, g = svg(480, 226, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(path('M60 24V178Q62 196 90 196H390Q418 196 420 178V24', 'lnk', { style: 'fill:none;stroke-width:3' })); b.forEach((c, i) => c.forEach((v, j) => { const x = 72 + i * 56, y = 152 - j * 40; g.append(s('rect', { x, y, width: 52, height: 36, rx: 3, class: ['fa', 'fb', 'fg'][v.p], opacity: (.16 + v.w / 30 * .44).toFixed(2) }), txt(x + 26, y + 16, 'ABC'[v.p], 'm s b'), txt(x + 26, y + 30, v.w + 't', 'm s')); })); const cy = 190 - cg * 40; g.append(line(44, cy, 436, cy, 'dash'), path(`M436 ${cy}l12 -7v14z`, 'fr'), txt(452, cy + 4, t('omosa'), 's'), txt(240, 216, t('jun'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tsumikae'), t('ko', { n: re }), re ? 'bad' : 'ok'), rd(t('jushin'), cg.toFixed(2) + t('danme'), cg < 1.8 ? 'ok' : cg > 2 ? 'bad' : '')), msg(t('s_' + m))); view.dataset.v = [m, re, cg.toFixed(2)].join(); if (!u) return; if (re === 0 && cg < 1.8) api.done(0); if (m === 'omoi') api.done(1);
    }
    draw();
  });
})();
