/* 講座：公平とは、何だろう */
(() => {
  const { h, s, svg, txt, line, arrow, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const gs = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R());

  /* 1. 列を消しても、消えない */
  window.CS.add('fairdrop', (el, t, api) => {
    let useT = true, useB = true, tie = .9; const view = h('div');
    const solve = (A, b) => { const n = b.length; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) if (j !== i) { const q = A[j][i] / A[i][i]; for (let k = 0; k < n; k++) A[j][k] -= q * A[i][k]; b[j] -= q * b[i]; } } return b.map((x, i) => x / A[i][i]); };
    function fit() {
      const R = rng(4), P = [...Array(1600)].map((_, i) => { const m = i % 2, g = 60 + 10 * gs(R), bus = R() < tie ? m : 1 - m; return { m, g, bus, y: g - 12 * m + 4 * gs(R) }; });
      const row = p => [1, p.g - 60, ...(useT ? [p.m] : []), ...(useB ? [p.bus] : [])], n = row(P[0]).length, A = [...Array(n)].map(() => Array(n).fill(0)), b = Array(n).fill(0);
      P.forEach(p => { const r = row(p); for (let i = 0; i < n; i++) { b[i] += r[i] * p.y; for (let j = 0; j < n; j++) A[i][j] += r[i] * r[j]; } for (let i = 0; i < n; i++) A[i][i] += 1e-6; });
      const w = solve(A, b), q = (m, bus) => row({ g: 60, m, bus }).reduce((a, x, i) => a + x * w[i], 0); return [0, 1].map(m => tie * q(m, m) + (1 - tie) * q(m, 1 - m));
    }
    function draw(u) {
      const e = fit(), d = e[0] - e[1], v = svg(480, 132, { 'aria-label': t('aria'), 'data-fit': 1 }), X = q => 100 + (q - 40) / 30 * 330;
      [0, 1].forEach(m => { const y = 14 + m * 46; v.append(txt(88, y + 20, t('m' + m), 'e s'), s('rect', { x: X(40), y, width: Math.max(0, X(e[m]) - X(40)), height: 28, rx: 3, class: m ? 'fb' : 'fa' }), txt(X(e[m]) + 6, y + 20, e[m].toFixed(1), 's mono')); });
      v.append(line(X(60), 6, X(60), 104, 'lns dash'), txt(X(60), 122, t('hon'), 'm s'));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('sa'), t('ten', { n: Math.abs(d).toFixed(1) }))), h('p', { class: 'msg' }, useT ? t('s_use') : d > 6 ? t('s_leak') : d > 2 ? t('s_half') : t('s_ok')));
      if (u) { if (!useT && useB && tie >= .85) api.done(0); if (!useT && Math.abs(d) < 2) api.done(1); }
    }
    el.append(pick([['1', t('machi1')], ['0', t('machi0')]], '1', v => { useT = v === '1'; draw(1); }).el, pick([['1', t('bus1')], ['0', t('bus0')]], '1', v => { useB = v === '1'; draw(1); }).el, slider(t('tie'), .5, 1, .05, tie, v => Math.round(v * 100) + '%', v => { tie = v; draw(1); }).el, view); draw();
  });

  /* 2. 2つの町に、線を引く */
  const inv = p => { let l = -6, u = 6, x = 0; for (let k = 0; k < 40; k++) { x = (l + u) / 2; const a = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2); let c = d * a * (.31938153 + a * (-.356563782 + a * (1.781477937 + a * (-1.821255978 + a * 1.330274429)))); if (x > 0) c = 1 - c; if (c < p) l = x; else u = x; } return x; };
  const Q = (m, n) => [...Array(n)].map((_, i) => Math.round(m + 14 * inv((i + .5) / n))), TOWN = r => ({ ok: Q(62, Math.round(100 * r)), ng: Q(42, 100 - Math.round(100 * r)) });
  const stat = (G, c) => { const a = G.ok.filter(x => x >= c).length, b = G.ng.filter(x => x >= c).length; return [a + b, a / G.ok.length * 100, a / (a + b || 1) * 100, b / G.ng.length * 100]; };
  window.CS.add('fairlines', (el, t, api) => {
    const c = [55, 55]; let r = .4; const view = h('div'), SL = [0, 1].map(i => slider(t('sen', { n: t('m' + i) }), 30, 80, 1, 55, v => t('ten', { n: v }), v => { c[i] = v; draw(1); }));
    function draw(u) {
      const G = [TOWN(.7), TOWN(r)], S = G.map((g, i) => stat(g, c[i])), v = svg(480, 262, { 'aria-label': t('aria'), 'data-fit': 1 }), X = q => 20 + Math.max(0, Math.min(100, q)) * 4.4;
      G.forEach((g, i) => {
        const y0 = 116 + i * 128, H = {}; v.append(txt(20, y0 - 92, t('m' + i), 'b s'), line(16, y0 + 1, 464, y0 + 1, 'ln'));
        for (const [k, cl] of [['ok', 'fg'], ['ng', 'fa']]) g[k].forEach(q => { const b = Math.round(q / 4); H[b] = (H[b] || 0) + 1; v.append(s('circle', { cx: X(b * 4), cy: y0 + 1 - H[b] * 6.6, r: 3, class: cl, opacity: q >= c[i] ? 1 : .35 })); });
        v.append(line(X(c[i]) - 6, y0 - 88, X(c[i]) - 6, y0 + 8, 'lnb'));
      });
      const same = [0, 1, 2, 3].map(k => Math.abs(S[0][k] - S[1][k]) <= 3.01), tb = h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, t('m0')), h('th', {}, t('m1')), h('th', {}, ''))), h('tbody', {}, ...[0, 1, 2, 3].map(k => h('tr', {}, h('th', {}, t('k' + k)), h('td', {}, Math.round(S[0][k]) + '%'), h('td', {}, Math.round(S[1][k]) + '%'), h('td', {}, same[k] ? t('onaji') : '')))));
      const n = same.filter(Boolean).length, valid = S.every(q => q[0] >= 10 && q[0] <= 90);
      view.replaceChildren(v, tb, h('p', { class: 'msg' }, !valid ? t('s_edge') : n === 4 ? t('s_all') : same[0] && !same[1] ? t('s_app') : same[1] && same[3] ? t('s_tpr') : same[2] ? t('s_ppv') : t('s0')));
      if (u && valid) { if (same[0] && r < .5) api.done(0); if (same[2] && r < .5) api.done(1); if (n === 4) api.done(2); }
    }
    el.append(SL[0].el, SL[1].el, slider(t('kaeseru'), .3, .7, .1, r, v => t('nin', { n: Math.round(v * 100) }), v => { r = v; draw(1); }).el, view); draw();
  });

  /* 3. 何を「正解」にするか */
  window.CS.add('fairgoal', (el, t, api) => {
    let acc = .6, by = 'kane'; const view = h('div'), R = rng(12), P = [...Array(60)].map((_, i) => ({ m: i % 2, b: 10 + 80 * ((i >> 1) + .5) / 30 + gs(R) * 3, e: gs(R) * 5 }));
    function draw(u) {
      const cost = p => p.b * (p.m ? acc : 1) + p.e, key = by === 'kane' ? cost : p => p.b, top = new Set([...P].sort((a, b) => key(b) - key(a)).slice(0, 20)), v = svg(480, 268, { 'aria-label': t('aria'), 'data-fit': 1 }), X = q => 54 + q * 4.1, Y = q => 226 - Math.max(0, q) * 2;
      v.append(line(54, 226, 470, 226, 'ln'), line(54, 226, 54, 10, 'ln'), txt(262, 258, t('ax'), 'm s'), txt(14, 118, t('ay'), 'm s', { transform: 'rotate(-90 14 118)' }));
      P.forEach(p => v.append(s('circle', { cx: X(p.b), cy: Y(cost(p)), r: top.has(p) ? 6 : 4, class: p.m ? 'fb' : 'fa', opacity: top.has(p) ? 1 : .35 })));
      const cut = Math.min(...[...top].map(key)); v.append(by === 'kane' ? line(54, Y(cut) + 5, 470, Y(cut) + 5, 'ln dash') : line(X(cut) - 6, 10, X(cut) - 6, 226, 'ln dash'));
      const n = [0, 1].map(m => [...top].filter(p => p.m === m).length), mn = [0, 1].map(m => { const a = [...top].filter(p => p.m === m).map(p => p.b); return a.length ? Math.min(...a) : null; });
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('m0'), t('nin', { n: n[0] })), read(t('m1'), t('nin', { n: n[1] }))), h('p', { class: 'msg' }, by !== 'kane' ? t('s_byo') : !n[1] ? t('s_none') : n[1] <= 7 ? t('s_kane', { a: Math.round(mn[0]), b: Math.round(mn[1]) }) : t('s_even')));
      if (u) { if (by === 'kane' && n[1] <= 3) api.done(0); if (by !== 'kane' && acc <= .7) api.done(1); }
    }
    el.append(pick([['kane', t('kane')], ['byo', t('byo')]], 'kane', v => { by = v; draw(1); }).el, slider(t('acc'), .3, 1, .1, acc, v => Math.round(v * 100) + '%', v => { acc = v; draw(1); }).el, view); draw();
  });

  /* 4. 見つけた所を、もっと見る */
  window.CS.add('fairloop', (el, t, api) => {
    let mode = 'max', D, sh, n, R = rng(31); const view = h('div');
    function reset() { D = [11, 10]; sh = []; n = 0; }
    const part = () => mode === 'max' ? (D[0] === D[1] ? .5 : D[0] > D[1] ? .9 : .1) : mode === 'half' ? .5 : D[0] / (D[0] + D[1]);
    function week() { const p = part(), k = Math.round(20 * p); let a = 0, b = 0; for (let i = 0; i < 20; i++) if (R() < .5) { if (i < k) a++; else b++; } sh.push(p); if (mode === 'fix') { D[0] += a / Math.max(.05, k / 20) / 2; D[1] += b / Math.max(.05, 1 - k / 20) / 2; } else { D[0] += a; D[1] += b; } n++; }
    function draw(u) {
      const v = svg(480, 176, { 'aria-label': t('aria'), 'data-fit': 1 }), T = D[0] + D[1], w = 380 / 40; v.append(txt(16, 14, t('mawari'), 's'), txt(16, 128, t('kiroku'), 's'));
      for (let i = 0; i < 40; i++) if (sh[i] !== undefined) v.append(s('rect', { x: 50 + i * w, y: 22, width: w - 1, height: 80 * sh[i], class: 'fa' }), s('rect', { x: 50 + i * w, y: 22 + 80 * sh[i], width: w - 1, height: 80 * (1 - sh[i]), class: 'fb' })); else v.append(s('rect', { x: 50 + i * w, y: 22, width: w - 1, height: 80, class: 'fs', opacity: .25 }));
      v.append(s('rect', { x: 50, y: 138, width: 380 * D[0] / T, height: 26, class: 'fa' }), s('rect', { x: 50 + 380 * D[0] / T, y: 138, width: 380 * D[1] / T, height: 26, class: 'fb' }), line(240, 134, 240, 168, 'ln dash'));
      const q = D[0] / T;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('shu'), t('kai', { n })), read(t('m0'), Math.round(q * 100) + '%'), read(t('m1'), Math.round(100 - q * 100) + '%')), h('p', { class: 'msg' }, n < 5 ? t('s0') : q > .65 || q < .35 ? t('s_run') : t('s_keep')));
      if (u && n >= 30) { if (mode === 'max' && (q > .7 || q < .3)) api.done(0); if (mode !== 'max' && q > .4 && q < .6) api.done(1); }
    }
    el.append(pick([['max', t('max')], ['half', t('half')], ['fix', t('fix')]], 'max', v => { mode = v; reset(); draw(); }).el, h('div', { class: 'row' }, btn(t('ichi'), () => { if (n < 40) week(); draw(1); }), btn(t('juu'), () => { for (let i = 0; i < 10 && n < 40; i++) week(); draw(1); }, 'main'), btn(t('hajime'), () => { reset(); draw(); })), view); reset(); draw();
  });
})();
