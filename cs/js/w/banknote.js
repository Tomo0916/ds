/* 技術の紹介「お札を、見分ける」 もようは、この教材の作りもの */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), lb = t => h('span', { class: 'lbl' }, t);
  const PT = [[0, 0], [30, 0], [8, 21], [-17, 13], [12, -26]], tf = (P, a, k, x, y) => P.map(([p, q]) => [x + k * (p * Math.cos(a) - q * Math.sin(a)), y + k * (p * Math.sin(a) + q * Math.cos(a))]);
  // 2点を選び、残り3点の場所を計算して、本当に点があるかを見る
  const find = (D, tol, one) => { const o = [], [ux, uy] = PT[1], L = 30; for (let i = 0; i < D.length; i++) for (let j = 0; j < D.length; j++) { if (i === j) continue; const dx = D[j][0] - D[i][0], dy = D[j][1] - D[i][1], d = Math.hypot(dx, dy); if (d < 14 || d > 62) continue; const k = d / L, a = Math.atan2(dy, dx) - Math.atan2(uy, ux); if (one && (Math.abs(k - 1) > .06 || Math.abs(a) > .06)) continue; const E = tf(PT, a, k, ...D[i]); let ok = 1; const ix = [i, j]; for (let q = 2; q < 5 && ok; q++) { let b = -1; for (let m = 0; m < D.length; m++) if (Math.hypot(D[m][0] - E[q][0], D[m][1] - E[q][1]) < tol * k) { b = m; break; } if (b < 0) ok = 0; else ix.push(b); } if (ok) o.push(ix); } return o; };

  add('bnstars', (el, t, api) => {
    let rot = 0, sc = 10, md = 'a', u = 0; const view = h('div'), r = rng(41), NO = Array.from({ length: 26 }, () => [(r() - .5) * 330, (r() - .5) * 190]).filter(([x, y]) => [[-95, -10], [85, 25]].every(([a, b]) => Math.hypot(x - a, y - b) > 46)), BASE = [...tf(PT, 0, 1, -95, -10), ...tf(PT, 0, 1, 85, 25), ...NO]; el.append(h('div', { class: 'row' }, lb(t('houhou')), pick([['a', t('sonomama')], ['b', t('hiritsu')]], 'a', v => { md = v; u = 1; draw(); }).el), slider(t('muki'), 0, 180, 5, rot, v => t('do', { n: v }), v => { rot = +v; u = 1; draw(); }).el, slider(t('ookisa'), 6, 13, 1, sc, v => t('bai', { n: (v / 10).toFixed(1) }), v => { sc = +v; u = 1; draw(); }).el, view);
    function draw() {
      const a = rot * Math.PI / 180, k = sc / 10, D = BASE.map(p => tf([p], a, k, 0, 0)[0]), F = find(D, 2.4, md === 'a'), g = svg(480, 300, { 'data-fit': 1, 'aria-label': t('aria') }), X = p => 240 + p[0], Y = p => 150 + p[1], cor = tf([[-190, -108], [190, -108], [190, 108], [-190, 108]], a, k * .98, 0, 0); g.append(s('rect', { x: 1, y: 1, width: 478, height: 298, rx: 10, class: 'bxs' }), s('polygon', { points: cor.map(p => X(p).toFixed(1) + ',' + Y(p).toFixed(1)).join(' '), class: 'bx' })); const hit = new Set(F.flat()); F.forEach(ix => ix.slice(1).forEach(m => g.append(line(X(D[ix[0]]), Y(D[ix[0]]), X(D[m]), Y(D[m]), 'lng', { 'stroke-width': 1.8 })))); D.forEach((p, i) => { if (X(p) > 6 && X(p) < 474 && Y(p) > 6 && Y(p) < 294) g.append(s('circle', { cx: X(p), cy: Y(p), r: 4.2 * Math.sqrt(k), class: hit.has(i) ? 'fg' : 'fa' })); }); PT.forEach(([p, q]) => g.append(s('circle', { cx: 44 + p * .7, cy: 262 + q * .7, r: 3, class: 'fk' }))); g.append(txt(78, 284, t('sagasu'), 's'));
      const n = F.length; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mitsuketa'), t('ko', { n }), n >= 2 ? 'ok' : 'bad')), msg(t(n >= 2 ? (md === 'a' ? 's_a_ok' : 's_b') : 's_a_ng'))); view.dataset.v = [md, rot, sc, n].join(); if (!u) return; if (md === 'a' && n === 0) api.done(0); if (md === 'b' && n >= 2 && rot % 90 && sc !== 10) api.done(1);
    }
    draw();
  });

  // ふつうの紙と、よごれたお札
  const run = (tol, need) => { const r = rng(77), T = 120; let fa = 0, fr = 0; for (let q = 0; q < T; q++) { const D = Array.from({ length: 46 }, () => [r() * 300, r() * 200]); if (find(D, tol).length >= need) fa++; } for (let q = 0; q < T; q++) { const D = []; for (let k = 0; k < 6; k++) tf(PT, r() * 6.28, 1, 50 + (k % 3) * 100, 50 + Math.floor(k / 3) * 100).forEach(([x, y]) => { if (r() > .07) D.push([x + (r() - .5) * 2.2, y + (r() - .5) * 2.2]); }); if (find(D, tol).length < need) fr++; } return [fa / T * 100, fr / T * 100]; };
  add('bnfalse', (el, t, api) => {
    let tol = 10, need = 1, u = 0; const view = h('div'), C = {}; el.append(slider(t('yurusu'), 4, 60, 2, tol, v => (v / 10).toFixed(1), v => { tol = +v; u = 1; draw(); }).el, slider(t('kazu'), 1, 5, 1, need, v => t('ko', { n: v }), v => { need = +v; u = 1; draw(); }).el, view);
    function draw() {
      const [a, b] = C[tol + '/' + need] = C[tol + '/' + need] || run(tol / 10, need), g = svg(480, 128, { 'data-fit': 1, 'aria-label': t('aria') }); [[a, 'machigai', 'fr'], [b, 'minogashi', 'fa']].forEach(([v, k, c], i) => { const y = 18 + i * 54; g.append(txt(8, y, t(k), 's'), s('rect', { x: 8, y: y + 8, width: 400, height: 20, rx: 4, class: 'fs', opacity: .18 }), s('rect', { x: 8, y: y + 8, width: Math.max(1.5, v * 4), height: 20, rx: 4, class: c }), txt(416, y + 24, Math.round(v) + '%', 's b')); }); view.replaceChildren(g, msg(t(a < 2 && b < 2 ? 's_yoi' : a >= b ? 's_machigai' : 's_minogashi', { a: Math.round(a), b: Math.round(b) }))); view.dataset.v = [tol, need, a.toFixed(1), b.toFixed(1)].join(); if (!u) return; if (a < 2 && b < 2) api.done(0); if (a > 20) api.done(1);
    }
    draw();
  });

  const SE = ['e', 'j', 'k', 'a'], CA = [['honmono', [1, 1, 1, 1]], ['shiwa', [0, 1, 1, 1]], ['furui', [1, 0, 1, 1]], ['yogore', [1, 1, 0, 1]], ['copy', [1, 0, 0, 1]], ['seimitsu', [1, 1, 0, 0]], ['omocha', [0, 0, 1, 0]]];
  add('bnsense', (el, t, api) => {
    const on = { e: 1 }; let al = 0, u = 0; const view = h('div'), bs = SE.map(k => { const b = btn(t('k_' + k), () => { on[k] = on[k] ? 0 : 1; b.setAttribute('aria-pressed', on[k] ? 'true' : 'false'); u = 1; draw(); }); b.setAttribute('aria-pressed', on[k] ? 'true' : 'false'); return b; }); el.append(h('div', { class: 'row' }, ...bs), h('div', { class: 'row' }, lb(t('kimari')), pick([['0', t('zenbu')], ['1', t('hitotsu')]], '0', v => { al = +v; u = 1; draw(); }).el), view);
    function draw() {
      const g = svg(480, 268, { 'data-fit': 1, 'aria-label': t('aria') }), K = SE.filter(k => on[k]); SE.forEach((k, i) => g.append(txt(196 + i * 56, 18, t('m_' + k), 'm s'))); g.append(txt(446, 18, t('hantei'), 'm s')); let bad = 0, rej = 0; CA.forEach(([c, v], i) => { const y = 28 + i * 34, real = i < 4, ng = SE.filter((k, q) => on[k] && !v[q]).length, pass = K.length && ng <= al; if (pass && !real) bad++; if (!pass && real) rej++; g.append(txt(6, y + 20, t(c), real ? 's b' : 's')); SE.forEach((k, q) => g.append(s('rect', { x: 172 + q * 56, y, width: 48, height: 29, rx: 5, class: on[k] ? (v[q] ? 'bxg' : 'bxr') : 'bxs', opacity: on[k] ? 1 : .4 }), txt(196 + q * 56, y + 21, v[q] ? '○' : '×', 'm b', { opacity: on[k] ? 1 : .35 }))); g.append(txt(446, y + 21, t(pass ? 'toosu' : 'kaesu'), 'm b s', { style: `fill:var(--${!!pass === real ? 'ok' : 'ng'})` })); }); g.append(line(6, 28 + 4 * 34 - 2, 474, 28 + 4 * 34 - 2, 'dash'));
      const st = !K.length ? 's_nashi' : bad && rej ? 's_dochira' : bad ? 's_toosu' : rej ? 's_kaesu' : 's_yoi'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nise'), t('ko', { n: bad }), bad ? 'bad' : 'ok'), rd(t('hon'), t('ko', { n: rej }), rej ? 'bad' : 'ok')), msg(t(st))); view.dataset.v = [K.join(''), al, bad, rej].join(); if (!u) return; if (st === 's_yoi') api.done(0); if (K.length === 4 && !al && rej) api.done(1);
    }
    draw();
  });
})();
