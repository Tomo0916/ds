/* 講座：ほかで学んだことを、持ちこむ */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const gs = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R());

  /* 1. 東京の1年を、ほかの町へ持ちこむ（月の平均気温は、気象庁の平年値） */
  const T0 = { tokyo: [5.4, 6.1, 9.4, 14.3, 18.8, 21.9, 25.7, 26.9, 23.3, 18, 12.5, 7.7], sapporo: [-3.2, -2.7, 1.1, 7.3, 13, 17, 21.1, 22.3, 18.6, 12.1, 5.2, -.9], naha: [17.3, 17.5, 19.1, 21.5, 24.2, 27.2, 29.1, 29, 27.9, 25.5, 22.5, 19], sydney: [23.2, 22.9, 22.1, 19.4, 16.4, 14.1, 13.1, 14.5, 16.6, 18.9, 20.4, 22.1] };
  const B = d => { const q = 6.28319 * d / 365; return [1, Math.cos(q), Math.sin(q), Math.cos(2 * q), Math.sin(2 * q)]; }, dot = (a, b) => a.reduce((x, y, i) => x + y * b[i], 0);
  const solve = (A, b) => { const n = b.length; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (j !== i) { const q = A[j][i] / A[i][i]; for (let k = 0; k < n; k++) A[j][k] -= q * A[i][k]; b[j] -= q * b[i]; } return b.map((x, i) => x / A[i][i]); };
  function fit(P, w0, lam) { const A = lam.map((l, i) => lam.map((_, j) => i === j ? l : 0)), b = lam.map((l, i) => l * w0[i]); P.forEach(([d, y]) => { const r = B(d); r.forEach((x, i) => { b[i] += x * y; r.forEach((z, j) => { A[i][j] += x * z; }); }); }); return solve(A, b); }
  const CV = {}; for (const k in T0) CV[k] = fit(T0[k].map((y, i) => [15 + i * 30.4, y]), [0, 0, 0, 0, 0], [0, 0, 0, 0, 0].map(() => 1e-6));
  window.CS.add('tftemp', (el, t, api) => {
    const DAY = [12, 38, 71, 120, 165, 210, 250, 300, 335, 95, 190, 275]; let c = 'sapporo', n = 4; const view = h('div');
    function draw(u) {
      const R = rng(8), P = DAY.map(d => [d, dot(B(d), CV[c]) + gs(R) * 1.6]).slice(0, n), a = fit(P, [0, 0, 0, 0, 0], [.02, .06, .06, .6, .6]), b = fit(P, CV.tokyo, [.02, .3, .3, 2, 2]), v = svg(480, 236, { 'aria-label': t('aria'), 'data-fit': 1 }), X = d => 40 + d / 365 * 430, Y = q => 170 - q * 4.4;
      for (const q of [0, 10, 20, 30]) v.append(line(40, Y(q), 470, Y(q), 'lns'), txt(34, Y(q) + 4, q, 'e s')); [1, 4, 7, 10].forEach(m => v.append(txt(X((m - .5) * 30.4), 230, t('gatsu', { n: m }), 'm s')));
      const curve = (w, cls) => { let p = ''; for (let d = 0; d <= 365; d += 5) p += `${d ? 'L' : 'M'}${X(d).toFixed(1)} ${Y(Math.max(-9, Math.min(35, dot(B(d), w)))).toFixed(1)}`; v.append(path(p, cls)); }; curve(CV[c], 'lns dash'); curve(a, 'lna'); curve(b, 'lnb'); P.forEach(([d, y]) => v.append(s('circle', { cx: X(d), cy: Y(y), r: 5, class: 'fg' })));
      const miss = w => { let e = 0; for (let d = 0; d < 365; d += 5) e += Math.abs(dot(B(d), w) - dot(B(d), CV[c])); return e / 73; }, ea = miss(a), eb = miss(b);
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('massara'), t('do', { n: ea.toFixed(1) })), read(t('tokyo'), t('do', { n: eb.toFixed(1) }))), h('p', { class: 'msg' }, eb < ea - .5 ? t('s_good') : ea < eb - .5 ? t('s_bad') : t('s_same')));
      if (u) { if (c === 'sapporo' && n <= 2 && eb < 3) api.done(0); if (c === 'sydney' && ea < eb - .5) api.done(1); if (c !== 'sydney' && ea < 2.5) api.done(2); }
    }
    el.append(pick(['sapporo', 'naha', 'sydney'].map(k => [k, t(k)]), 'sapporo', v => { c = v; draw(1); }).el, slider(t('nissu'), 1, 12, 1, n, v => t('nichi', { n: v }), v => { n = v; draw(1); }).el, view); draw();
  });

  /* 2. 8つの数字で学んだ「見方」を、残りの2つに使う（はじめに計算しておいた、本物の結果） */
  const RES = { '2と5': [[59, 90], [66, 92], [78, 95], [87, 96], [95, 96], [98, 98]], '0と3': [[57, 83], [61, 86], [72, 92], [83, 93], [94, 95], [98, 96]], '3と9': [[52, 58], [54, 60], [60, 66], [68, 70], [77, 72], [87, 76]] }, NS = [1, 2, 4, 8, 16, 40], EYE = '6854445577656446588464567662655655435776443434695566466644566466 6664463555544535445226243433647365773155687543565986636647751458 5425444374332133555524036653126695742577647754556754267535645344 3543546640137534635333222011245343546222346534336335352465664344 5534557724657878554357976534646547334435488623356764423277654435 4454356545444478335774745769667686577641586874718452556387464566 4335874524234654213762231307765224336543013374432024343153362745 5415669655547585434655776844556476664464365555553734221255235232 5665454634555545544554354013353412334244334244343464544545665446 3015543241162444212414553556551145446424039853023163244132344234 3565245445334366651345345343444755556474422336964453355547563755 6745767563444957554227896563325268862235367652044366332453665234'.split(' ');
  window.CS.add('tfdigit', (el, t, api) => {
    let k = '2と5', i0 = 0; const view = h('div');
    function draw(u) {
      const r = RES[k], v = svg(480, 252, { 'aria-label': t('aria'), 'data-fit': 1 }), X = i => 60 + i * 78, Y = q => 160 - (q - 50) * 2.7;
      for (const q of [50, 75, 100]) v.append(line(46, Y(q), 470, Y(q), 'lns'), txt(42, Y(q) + 4, q + '%', 'e s')); [0, 1].forEach(j => { v.append(path(r.map((q, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(q[j])}`).join(''), j ? 'lnb' : 'lna')); r.forEach((q, i) => v.append(s('circle', { cx: X(i), cy: Y(q[j]), r: i === i0 ? 7 : 3.5, class: j ? 'fb' : 'fa' }))); }); NS.forEach((n, i) => v.append(txt(X(i), 180, t('mai', { n }), 'm s' + (i === i0 ? ' b' : ''))));
      v.append(txt(20, 204, t('mikata'), 's')); EYE.forEach((w, j) => { const g = s('g', { 'shape-rendering': 'crispEdges' }); [...w].forEach((q, i) => { const z = Math.round(+q * 26 + 10); g.append(s('rect', { x: 20 + j * 37.5 + i % 8 * 4, y: 214 + (i >> 3) * 4, width: 4, height: 4, style: `fill:rgb(${z},${z},${z})` })); }); v.append(g); });
      const [a, b] = r[i0]; view.replaceChildren(v, h('div', { class: 'reads' }, read(t('massara'), a + '%'), read(t('mochikomu'), b + '%')), h('p', { class: 'msg' }, b - a >= 10 ? t('s_big') : b === a ? t('s_onaji') : b > a ? t('s_small') : t('s_lose')));
      if (u) { if (b - a >= 25) api.done(0); if (b < a) api.done(1); }
    }
    el.append(pick(Object.keys(RES).map(q => [q, t('kumi', { a: q[0], b: q[2] })]), k, v => { k = v; draw(1); }).el, slider(t('kazu'), 0, 5, 1, 0, v => t('mai', { n: NS[v] }), v => { i0 = v; draw(1); }).el, view); draw();
  });

  /* 3. 大きな表を、細い2つの表のかけ算で直す */
  window.CS.add('tflora', (el, t, api) => {
    const N = 24, R = rng(14), rnd = () => { const a = [...Array(N)].map(() => gs(R)); return a.map((_, i) => (a[i] + .8 * a[(i + 1) % N] + .5 * a[(i + 2) % N])); }, M = [...Array(N)].map(() => Array(N).fill(0)); [2.2, 1.5, 1].forEach(z => { const a = rnd(), b = rnd(); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) M[i][j] += z * a[i] * b[j]; }); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) M[i][j] += gs(R) * .12;
    const rest = M.map(r => [...r]), PAIR = []; for (let k = 0; k < 8; k++) { let b = [...Array(N)].map(() => gs(R)), a; for (let it = 0; it < 60; it++) { a = rest.map(r => dot(r, b)); const n = Math.hypot(...a); a = a.map(q => q / n); b = b.map((_, j) => a.reduce((x, q, i) => x + q * rest[i][j], 0)); } PAIR.push([a, b]); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) rest[i][j] -= a[i] * b[j]; }
    let r = 1; const view = h('div'), nm = m => Math.sqrt(m.flat().reduce((x, y) => x + y * y, 0));
    function draw(u) {
      const Q = M.map((_, i) => M.map((__, j) => PAIR.slice(0, r).reduce((x, [a, b]) => x + a[i] * b[j], 0))), err = nm(M.map((q, i) => q.map((z, j) => z - Q[i][j]))) / nm(M), v = svg(480, 214, { 'aria-label': t('aria'), 'data-fit': 1 }), mx = 7, cell = (g, x, y, w, z) => { const q = Math.max(-1, Math.min(1, z / mx)); g.append(s('rect', { x, y, width: w, height: w, class: q > 0 ? 'fa' : 'fb', opacity: Math.abs(q).toFixed(2) })); };
      const g = s('g', { 'shape-rendering': 'crispEdges' }); M.forEach((q, i) => q.forEach((z, j) => cell(g, 10 + j * 6, 40 + i * 6, 6, z))); for (let k = 0; k < r; k++) for (let i = 0; i < N; i++) { cell(g, 184 + k * 6, 40 + i * 6, 6, PAIR[k][0][i] * 14); cell(g, 244 + (i % 24) * 3, 40 + k * 6, 3, PAIR[k][1][i] * .5); } Q.forEach((q, i) => q.forEach((z, j) => cell(g, 330 + j * 6, 40 + i * 6, 6, z))); v.append(g);
      v.append(txt(82, 28, t('hoshii'), 'm s'), txt(250, 28, t('hosoi'), 'm s'), txt(402, 28, t('kaketa'), 'm s'), txt(82, 204, t('ko', { n: N * N }), 'm s'), txt(250, 204, t('ko', { n: 2 * N * r }), 'm s b'));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('nokori'), Math.round(err * 100) + '%')), h('p', { class: 'msg' }, err > .1 ? t('s_ng') : r > 3 ? t('s_over') : t('s_ok')));
      if (u) { if (err < .1 && 2 * N * r <= 144) api.done(0); if (r >= 6) api.done(1); }
    }
    el.append(slider(t('futosa'), 1, 8, 1, 1, v => t('retsu', { n: v }), v => { r = v; draw(1); }).el, view); draw();
  });
})();
