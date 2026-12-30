/* 講座「差分を見つける」 */
(() => {
  const { add, h, s, svg, txt, line, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const lcs = (a, b) => { const T = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0)); for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]); return T; };
  const script = (a, b) => { const T = lcs(a, b), o = []; let i = 0, j = 0; while (i < a.length || j < b.length) { if (i < a.length && j < b.length && a[i] === b[j]) { o.push([0, a[i]]); i++; j++; } else if (j === b.length || (i < a.length && T[i + 1][j] >= T[i][j + 1])) o.push([-1, a[i++]]); else o.push([1, b[j++]]); } return o; };

  add('difflive', (el, t, api) => {
    const mk = k => { const x = h('textarea', { class: 'in', rows: 6, 'aria-label': t(k), spellcheck: 'false', style: 'width:100%;font-size:14px;line-height:1.6;resize:vertical' }); x.value = t('s' + k).split('|').join('\n'); x.addEventListener('input', () => draw(1)); return x; }, A = mk('a'), B = mk('b'), view = h('div');
    el.append(h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:10px' }, h('div', {}, h('span', { class: 'lbl' }, t('a')), A), h('div', {}, h('span', { class: 'lbl' }, t('b')), B)), view);
    function draw(u) {
      const a = A.value.split('\n').slice(0, 60), b = B.value.split('\n').slice(0, 60), D = script(a, b), del = D.filter(d => d[0] < 0), ins = D.filter(d => d[0] > 0), q = x => x.replace(/[\s\u3000]+/g, ''), sp = del.some(d => q(d[1]) && ins.some(e => e[1] !== d[1] && q(e[1]) === q(d[1]))), mv = del.length && a.length === b.length && [...a].sort().join('\n') === [...b].sort().join('\n'), show = x => sp ? x.replace(/[ \u3000\t]/g, '␣') : x;
      view.replaceChildren(h('div', { role: 'group', 'aria-label': t('aria'), style: 'margin:10px 0;border:2px solid var(--line);border-radius:12px;overflow:hidden' }, ...D.map(([k, x]) => h('div', { style: `display:flex;gap:10px;padding:4px 12px;min-height:1.9em;background:var(${k < 0 ? '--ngbg' : k > 0 ? '--okbg' : '--card'})` }, h('b', { class: 'mono ' + (k < 0 ? 'ng' : 'ok'), style: 'width:1em' }, k < 0 ? '−' : k > 0 ? '＋' : ''), h('span', { style: 'white-space:pre-wrap;word-break:break-all' }, show(x))))), h('div', { class: 'read' }, rd(t('d'), t('ko', { n: del.length }), del.length ? 'ng' : ''), rd(t('i'), t('ko', { n: ins.length }), ins.length ? 'ok' : ''), rd(t('k'), t('ko', { n: D.length - del.length - ins.length }))), msg(t(!del.length && !ins.length ? 'm0' : sp ? 'm3' : mv ? 'm2' : 'm1'))); if (!u) return; if (mv) api.done(0); if (sp) api.done(1);
    }
    draw();
  });

  add('diffpath', (el, t, api) => {
    const a = [...'ABCABBA'], b = [...'CBABAC'], W = a.length, H = b.length; let P = [[0, 0]], auto = 0; const view = h('div'); el.append(view);
    const cost = () => { let c = 0; for (let i = 1; i < P.length; i++) if (P[i][0] === P[i - 1][0] || P[i][1] === P[i - 1][1]) c++; return c; };
    function draw() {
      const g = svg(480, 356, { 'aria-label': t('aria') }), X = i => 62 + i * 54, Y = j => 50 + j * 48, [x, y] = P[P.length - 1]; for (let i = 0; i <= W; i++) g.append(line(X(i), Y(0), X(i), Y(H), 'lns')); for (let j = 0; j <= H; j++) g.append(line(X(0), Y(j), X(W), Y(j), 'lns')); a.forEach((c, i) => g.append(txt(X(i) + 27, 34, c, 'm b l mono'))); b.forEach((c, j) => g.append(txt(38, Y(j) + 30, c, 'm b l mono'))); a.forEach((c, i) => b.forEach((d, j) => { if (c === d) g.append(line(X(i), Y(j), X(i + 1), Y(j + 1), 'ln lng')); })); for (let i = 1; i < P.length; i++) g.append(s('line', { x1: X(P[i - 1][0]), y1: Y(P[i - 1][1]), x2: X(P[i][0]), y2: Y(P[i][1]), class: 'ln lna', style: 'stroke-width:5;stroke-linecap:round' })); g.append(s('circle', { cx: X(W), cy: Y(H), r: 9, style: 'fill:none;stroke:var(--ok);stroke-width:3' }), s('circle', { cx: X(x), cy: Y(y), r: 8, class: 'fa' }));
      const go = (dx, dy) => () => { P.push([x + dx, y + dy]); auto = 0; if (P[P.length - 1][0] === W && P[P.length - 1][1] === H) { api.done(0); if (cost() === 5) api.done(1); } draw(); }, B = (k, ok, dx, dy) => { const q = btn(t(k), go(dx, dy), 'primary'); q.disabled = !ok; return q; }, end = x === W && y === H, c = cost();
      const back = btn(t('u'), () => { if (P.length > 1) P.pop(); auto = 0; draw(); }, 'sm'); view.replaceChildren(g, h('div', { class: 'row' }, B('r', x < W, 1, 0), B('d', y < H, 0, 1), B('g', x < W && y < H && a[x] === b[y], 1, 1)), h('div', { class: 'row' }, back, btn(t('re'), () => { P = [[0, 0]]; auto = 0; draw(); }, 'sm'), btn(t('bst'), () => { P = [[0, 0]]; script(a, b).forEach(([k]) => { const [p, q] = P[P.length - 1]; P.push([p + (k <= 0 ? 1 : 0), q + (k >= 0 ? 1 : 0)]); }); auto = 1; draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('c'), t('ko', { n: c }), end && c === 5 ? 'ok' : '')), msg(auto ? t('m3') : !end ? t('m0') : c === 5 ? t('m2') : t('m1', { n: c })));
    }
    draw();
  });

  add('diffspeed', (el, t, api) => {
    const N = 60; let n = 4; const view = h('div'), cv = h('canvas', { width: 488, height: 488, role: 'img', 'aria-label': t('aria'), style: 'width:min(100%,320px);display:block;margin:6px auto;border-radius:8px' }); el.append(slider(t('n'), 0, 60, 1, n, v => t('ko', { n: v }), v => { n = +v; draw(1); }).el, cv, view);
    function draw(u) {
      const r = rng(4), I = Array.from({ length: N }, (_, i) => [r(), i]).sort((p, q) => p[0] - q[0]).map(p => p[1]), a = Array.from({ length: N }, (_, i) => i), b = a.slice(); I.slice(0, n).forEach(i => { b[i] = 1000 + i; }); const V = { 1: 0 }, S = new Set(), mark = (x, y) => S.add(y * 61 + x); let D = 0, end = 0; for (; D <= 2 * N && !end; D++) for (let k = -D; k <= D; k += 2) { let x = k === -D || (k !== D && V[k - 1] < V[k + 1]) ? V[k + 1] : V[k - 1] + 1, y = x - k; if (x > N || y > N) { V[k] = x; continue; } mark(x, y); while (x < N && y < N && a[x] === b[y]) { x++; y++; mark(x, y); } V[k] = x; if (x >= N && y >= N) { end = 1; break; } } D--;
      const c = cv.getContext && cv.getContext('2d'); if (c) { const st = window.getComputedStyle(cv), col = k => st.getPropertyValue(k) || '#888'; c.fillStyle = 'rgba(128,128,128,.18)'; c.fillRect(0, 0, 488, 488); c.fillStyle = '#5b8cff'; S.forEach(v => c.fillRect(v % 61 * 8, (v / 61 | 0) * 8, 7, 7)); }
      const m = S.size; view.replaceChildren(h('div', { class: 'read' }, rd(t('d'), t('te', { n: 2 * n })), rd(t('v'), t('ci', { n: m.toLocaleString('en-US') })), rd(t('al'), t('ci', { n: '3,721' }))), msg(t(!n ? 'm0' : m < 700 ? 'm1' : m < 2400 ? 'm2' : 'm3'))); if (!u) return; if (n === 1) api.done(0); if (m >= 1000) api.done(1);
    }
    draw();
  });

  add('chunkshift', (el, t, api) => {
    let k = 0, e = 0; const view = h('div'), T = [...t('tx')], ad = [...t('ad')]; el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; draw(1); }).el), row(t('e'), pick([0, 1, 2, 3].map(i => [i, t('e' + i)]), 0, v => { e = +v; draw(1); }).el), view);
    const code = c => { let x = c ? c.codePointAt(0) : 32; x = Math.imul(x ^ x >>> 7, 0x9E3779B1); x ^= x >>> 15; x = Math.imul(x, 0x85EBCA6B); return (x ^ x >>> 13) >>> 0; }, cut = a => { const o = []; let b = []; a.forEach((c, i) => { b.push(c); if (k ? ((code(c) * 31 + code(a[i - 1]) * 7 + code(a[i - 2])) >>> 0 >>> 8) % 8 === 0 && b.length >= 4 : b.length === 12) { o.push(b.join('')); b = []; } }); if (b.length) o.push(b.join('')); return o; };
    function draw(u) {
      const old = new Set(cut(T)), N = e === 1 ? [...ad, ...T] : e === 2 ? [...T.slice(0, 80), ...ad, ...T.slice(80)] : e === 3 ? [...T, ...ad] : T, C = cut(N); let send = 0; const els = C.map(c => { const no = !old.has(c); if (no) send += [...c].length; return h('span', { style: `display:inline;padding:3px 5px;margin:0 3px 0 0;border-radius:6px;line-height:2.1;box-decoration-break:clone;-webkit-box-decoration-break:clone;background:var(${no ? '--ngbg' : '--okbg'});border-bottom:2px solid var(${no ? '--ng' : '--ok'})` }, c); });
      view.replaceChildren(h('div', { role: 'group', 'aria-label': t('aria'), style: 'margin:10px 0' }, ...els.flatMap(x => [x, ' '])), h('div', { class: 'read' }, rd(t('s'), t('mo', { n: send }), send > 60 ? 'ng' : 'ok'), rd(t('al'), t('mo', { n: N.length }))), msg(t(!e ? 'm0' : k ? 'm3' : ['', 'm1', 'm2', 'm4'][e]))); if (u && e === 1) api.done(k);
    }
    draw();
  });
})();
