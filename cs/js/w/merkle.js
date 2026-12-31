/* 講座「要約の、要約」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  // 練習用の、短い要約（16けたの2進数 → 16進4文字）
  const H = x => { let z = 2166136261; for (const c of String(x)) { z ^= c.charCodeAt(0); z = Math.imul(z, 16777619); } z ^= z >>> 13; z = Math.imul(z, 0x5bd1e995); return ((z ^ (z >>> 15)) & 0xffff).toString(16).padStart(4, '0').toUpperCase(); };
  // L[0]=葉 … L[k]=根
  const tree = A => { const L = [A.map(a => H('l' + a))]; while (L[L.length - 1].length > 1) { const p = L[L.length - 1], q = []; for (let i = 0; i < p.length; i += 2) q.push(H('n' + p[i] + p[i + 1])); L.push(q); } return L; };
  const node = (g, x, y, w, c, tx, on, lab) => { const G = s('g', on ? { tabindex: 0, role: 'button', 'aria-label': lab, style: 'cursor:pointer' } : {}); G.append(s('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 4, class: c }), txt(x, y + 4, tx, 'm s mono')); if (on) { G.addEventListener('click', on); G.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); on(); } }); } g.append(G); return G; };

  add('mtfind', (el, t, api) => {
    const N = 16; let nc = 1, sd = 1, u = 0, op, A, B, TA, TB, bad; const view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('chigai')), pick([[1, t('ko', { n: 1 })], [3, t('ko', { n: 3 })], [0, t('ko', { n: 0 })]], nc, v => { nc = +v; u = 1; reset(); }).el), view);
    function reset() { const r = rng(sd * 53 + nc); A = Array.from({ length: N }, (_, i) => 'file' + i); B = [...A]; bad = new Set(); while (bad.size < nc) bad.add(Math.floor(r() * N)); bad.forEach(i => { B[i] += 'x'; }); TA = tree(A); TB = tree(B); op = {}; draw(); }
    function draw() {
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = (l, i) => 16 + (i + .5) * 448 / (N >> l), Y = l => 208 - l * 46; let c = 0, found = 0;
      for (let l = 4; l >= 0; l--) for (let i = 0; i < N >> l; i++) { const vis = l === 4 || op[(l + 1) + '/' + (i >> 1)] === 1, o = op[l + '/' + i]; if (l < 4) g.append(line(X(l, i), Y(l) - 12, X(l + 1, i >> 1), Y(l + 1) + 12, 'ln', { opacity: vis ? .9 : .25 })); if (o !== undefined) { c++; if (!l && o) found++; } }
      for (let l = 4; l >= 0; l--) for (let i = 0; i < N >> l; i++) { const vis = l === 4 || op[(l + 1) + '/' + (i >> 1)] === 1, k = l + '/' + i, o = op[k], w = l ? 44 : 25; node(g, X(l, i), Y(l), w, o === 1 ? 'bxr' : o === 0 ? 'bxg' : vis ? 'bxa' : 'bxs', o === undefined ? (vis ? '?' : l ? '' : i + 1) : l ? TA[l][i] : i + 1, vis && o === undefined ? () => { op[k] = TA[l][i] === TB[l][i] ? 0 : 1; u = 1; draw(); } : null, t('kuraberu', { n: i + 1 })); }
      const rest = Object.keys(op).filter(k => op[k] === 1 && +k.split('/')[0] > 0).some(k => { const [l, i] = k.split('/').map(Number); return op[(l - 1) + '/' + 2 * i] === undefined || op[(l - 1) + '/' + (2 * i + 1)] === undefined; }), fin = op['4/0'] !== undefined && !rest;
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('betsu'), () => { sd++; reset(); })), h('div', { class: 'read' }, rd(t('kurabeta'), t('kai', { n: c })), rd(t('mitsuketa'), t('ko', { n: found }), fin ? 'ok' : '')), msg(t(!c ? 's_0' : fin ? (nc === 0 ? 's_onaji' : 's_mitsuketa') : op['4/0'] === 1 && c === 1 ? 's_ne' : 's_tochu', { n: c }))); view.dataset.v = [nc, c, found, fin].join(); if (!u) return; if (fin && nc === 1) api.done(0); if (fin && nc === 0) api.done(1);
    }
    reset();
  });

  const WD = ['りんご', 'みかん', 'ぶどう', 'もも', 'なし', 'かき', 'すいか', 'いちご'];
  add('mtproof', (el, t, api) => {
    let i0 = 2, ch = 0, bg = 3, u = 0; const view = h('div'), T = tree(WD), se = {}; el.append(slider(t('dore'), 1, 8, 1, i0 + 1, v => t('ban', { n: v }), v => { i0 = v - 1; u = 1; draw(); }).el, h('div', { class: 'row' }, pick([[0, t('hon')], [1, t('nise')]], ch, v => { ch = +v; u = 1; draw(); }).el), view, slider(t('zentai'), 3, 30, 1, bg, v => t('ken', { n: (2 ** v).toLocaleString('en-US') }), v => { bg = +v; u = 1; tail(); }).el); const tl = h('div'); el.append(tl);
    function tail() { tl.replaceChildren(h('div', { class: 'read' }, rd(t('watasu'), t('ko', { n: bg })), rd(t('ryou'), t('byte', { n: bg * 32 })))); view.dataset.b = bg; if (u && bg >= 20) api.done(1); }
    function draw() {
      const g = svg(480, 218, { 'data-fit': 1, 'aria-label': t('aria') }), X = (l, i) => 16 + (i + .5) * 448 / (8 >> l), Y = l => 176 - l * 50, P = []; let v = H('l' + WD[i0] + (ch ? '!' : '')), i = i0; const calc = { ['0/' + i0]: v }, sib = {}; for (let l = 0; l < 3; l++) { const b = i ^ 1; sib[l + '/' + b] = 1; v = i & 1 ? H('n' + T[l][b] + v) : H('n' + v + T[l][b]); i >>= 1; calc[(l + 1) + '/' + i] = v; } const ok = v === T[3][0];
      for (let l = 0; l < 3; l++) for (let j = 0; j < 8 >> l; j++) { const k = l + '/' + j, on = k in calc || sib[k]; g.append(line(X(l, j), Y(l) - 12, X(l + 1, j >> 1), Y(l + 1) + 12, on ? 'lna' : 'ln', { opacity: on ? 1 : .3 })); } for (let l = 0; l <= 3; l++) for (let j = 0; j < 8 >> l; j++) { const k = l + '/' + j; node(g, X(l, j), Y(l), 46, k in calc ? (l === 3 ? (ok ? 'bxg' : 'bxr') : 'bxa') : sib[k] ? 'bxb' : 'bxs', k in calc ? calc[k] : sib[k] ? T[l][j] : ''); } WD.forEach((w, j) => g.append(txt(X(0, j), 208, j === i0 ? w + (ch ? '!' : '') : w, 'm s', { opacity: j === i0 ? 1 : .55 }))); g.append(txt(300, 30, t('shitteru', { n: T[3][0] }), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('deta'), v), rd(t('kekka'), t(ok ? 'icchi' : 'fuicchi'), ok ? 'ok' : 'bad')), msg(t(ok ? 's_ok' : 's_ng'))); view.dataset.v = [i0, ch, v, ok].join(); se[ch] = 1; if (u && se[0] && se[1]) api.done(0);
    }
    draw(); tail();
  });

  add('mtlog', (el, t, api) => {
    let m = 6, n = 12, rw = 0, u = 0; const view = h('div'), se = {}; el.append(slider(t('kinou'), 1, 15, 1, m, v => t('ken', { n: v }), v => { m = +v; if (n < m) n = m; u = 1; draw(); }).el, slider(t('fueta'), 0, 10, 1, n - m, v => t('ken', { n: v }), v => { n = Math.min(16, m + +v); u = 1; draw(); }).el, h('div', { class: 'row' }, pick([[0, t('tasu')], [1, t('kaki')]], rw, v => { rw = +v; u = 1; draw(); }).el), view);
    function draw() {
      const base = Array.from({ length: 16 }, (_, i) => 'k' + i), now = base.map((x, i) => rw && i === Math.floor((m - 1) / 2) ? x + 'z' : x), hs = (A, a, b) => { if (b - a === 1) return H('l' + A[a]); let k = 1; while (k * 2 < b - a) k *= 2; return H('n' + hs(A, a, a + k) + hs(A, a + k, b)); }, old = hs(base, 0, m), bl = []; let a = 0, z = 16; while (a < m) { while (z > m - a) z /= 2; bl.push([a, z]); a += z; } let v = null; for (let i = bl.length - 1; i >= 0; i--) { const q = hs(now, bl[i][0], bl[i][0] + bl[i][1]); v = v === null ? q : H('n' + q + v); } const ok = v === old;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 12 + i * 28.6; for (let i = 0; i < n; i++) g.append(s('rect', { x: X(i), y: 128, width: 25, height: 25, rx: 4, class: i < m ? (rw && now[i] !== base[i] ? 'bxr' : 'bxb') : 'bxg' }), txt(X(i) + 12.5, 145, i + 1, 'm s')); bl.forEach(([p, w]) => { const l = Math.log2(w), y = 100 - l * 18, x0 = X(p), x1 = X(p + w) - 4; g.append(path(`M${x0} 124L${(x0 + x1) / 2} ${y}L${x1} 124Z`, 'bxa'), txt((x0 + x1) / 2, l > 1 ? 118 : y - 5, w, 'm s')); }); g.append(txt(X(0), 176, t('mae'), 's')); if (n > m) g.append(txt(X(n) - 4, 176, t('ato'), 'e s')); g.append(line(X(m) - 2, 14, X(m) - 2, 160, 'dash'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('oboe'), old), rd(t('naoshi'), v, ok ? 'ok' : 'bad')), msg(t(ok ? 's_ok' : 's_ng', { n: bl.length, w: bl.map(b => b[1]).join(' ＋ '), m }))); view.dataset.v = [m, n, rw, bl.length, ok].join(); if (!u) return; if (!ok) api.done(0); if (ok && bl.length === 1 && n > m && m >= 4) api.done(1);
    }
    draw();
  });
})();
