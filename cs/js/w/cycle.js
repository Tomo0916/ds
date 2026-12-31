/* 講座「うさぎと、かめで、輪を見つける」 */
(() => {
  const { add, h, s, svg, txt, line, path, arrow, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('cyrace', (el, t, api) => {
    let mu = 4, la = 7, a, b, k, ph, u = 0; const view = h('div'), full = () => mu + la, go = i => la ? (i < mu + la ? i : mu + (i - mu) % la) : Math.min(i, mu); el.append(slider(t('oppo'), 0, 8, 1, mu, v => t('ko', { n: v }), v => { mu = +v; if (!mu && !la) la = 1; u = 1; reset(); }).el, slider(t('wa'), 0, 12, 1, la, v => +v ? t('ko', { n: v }) : t('nashi'), v => { la = +v; u = 1; reset(); }).el, view);
    function reset() { a = 0; b = 0; k = 0; ph = 1; draw(); }
    function step() { if (ph === 1) { a = go(a + 1); b = la ? go(go(b + 1) + 1) : b + 2; k++; if (!la && b >= mu) { b = mu; ph = 9; } else if (la && a === b) ph = 2; } else if (ph === 2) { a = 0; k = 0; ph = a === b ? 4 : 3; } else if (ph === 3) { a = go(a + 1); b = go(b + 1); k++; if (a === b) ph = 4; } }
    function draw() {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }), R = la > 1 ? 30 + la * 4.6 : 0, cx = 454 - R - 14, ex = la ? cx - R : 440, P = i => i < mu || !la ? [mu ? 22 + (ex - 22) * i / Math.max(1, mu) : ex, 106] : la === 1 ? [ex, 106] : [cx - R * Math.cos((i - mu) / la * 6.2832), 106 - R * Math.sin((i - mu) / la * 6.2832)], n = la ? full() : mu + 1, link = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = (q[0] - p[0]) / d, y = (q[1] - p[1]) / d; g.append(line(p[0] + x * 11, p[1] + y * 11, q[0] - x * 12, q[1] - y * 12, 'ln')); const X = q[0] - x * 11, Y = q[1] - y * 11; g.append(path(`M${X} ${Y}L${X - x * 7 - y * 4} ${Y - y * 7 + x * 4}L${X - x * 7 + y * 4} ${Y - y * 7 - x * 4}Z`, 'fk')); };
      for (let i = 0; i < n - 1; i++) link(P(i), P(i + 1)); if (la > 1) link(P(n - 1), P(mu)); if (la === 1) g.append(path(`M${ex + 5} 97C${ex + 34} 66 ${ex - 34} 66 ${ex - 6} 96`, 'ln', { style: 'fill:none' })); for (let i = 0; i < n; i++) { const [x, y] = P(i); g.append(s('circle', { cx: x, cy: y, r: 10, class: ph === 4 && i === mu ? 'fg' : 'bx', style: 'stroke:var(--ink2)' })); }
      if (ph === 4) g.append(txt(P(mu)[0] - (la > 1 ? 14 : 0), 80, t('iri'), la > 1 ? 'e s' : 'm s')); const [ax, ay] = P(a), [bx, by] = P(b), same = a === b; g.append(s('circle', { cx: ax - (same ? 7 : 0), cy: ay, r: 11, class: 'fb' }), txt(ax - (same ? 7 : 0), ay + 4.5, t('ka'), 'm s', { style: 'fill:var(--bg);font-weight:700' }), s('circle', { cx: bx + (same ? 7 : 0), cy: by, r: 11, class: 'fa' }), txt(bx + (same ? 7 : 0), by + 4.5, t('usa'), 'm s', { style: 'fill:var(--bg);font-weight:700' }));
      const sm = ph === 9 ? 's_nashi' : ph === 4 ? 's_iri' : ph === 3 ? 's_modoru' : ph === 2 ? 's_deai' : !k ? 's_0' : la && a >= mu ? 's_oi' : 's_iku', D = la && a >= mu && b >= mu ? ((a - b) % la + la) % la : null, end = ph === 9 || ph === 4;
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t(ph === 2 ? 'modosu' : 'susumu'), () => { if (end) return; u = 1; step(); draw(); }, 'pri'), btn(t('made'), () => { if (end) return; u = 1; const z = ph; let i = 0; do step(); while (ph === z && ++i < 99); draw(); }), btn(t('hajime'), reset)), h('div', { class: 'read' }, rd(t('hosu'), t('ho', { n: k })), rd(t('nokori'), ph < 3 && D !== null ? t('ko', { n: D }) : '—')), msg(t(sm, { k, l: la, m: mu }))); view.dataset.v = [mu, la, ph, k, a, b].join(); if (!u) return; if (ph === 4) api.done(0); if (ph === 9) api.done(1);
    }
    reset();
  });

  const RU = { nijo: [31, x => (x * x + 7) % 31], bai: [31, x => (6 * x + 1) % 31], zen: [32, x => (5 * x + 3) % 32] };
  add('cyrule', (el, t, api) => {
    let r = 'nijo', x0 = 0, u = 0; const view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kisoku')), pick(Object.keys(RU).map(i => [i, t(i)]), r, v => { r = v; u = 1; draw(); }).el), slider(t('hajimari'), 0, 30, 1, x0, v => v, v => { x0 = +v; u = 1; draw(); }).el, view);
    function draw() {
      const [m, f] = RU[r], at = {}, P = []; let x = x0; while (!(x in at)) { at[x] = P.length; P.push(x); x = f(x); } const mu = at[x], la = P.length - mu, g = svg(480, 300, { 'data-fit': 1, 'aria-label': t('aria') }), Q = (v, R) => [240 + R * Math.sin(v / m * 6.2832), 150 - R * Math.cos(v / m * 6.2832)]; const ar = (a, b, c, w) => { const p = Q(a, 119), q = Q(b, 119), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (a === b) { const z = Q(a, 100); g.append(s('circle', { cx: z[0], cy: z[1], r: 13, style: `fill:none;stroke:var(${w});stroke-width:2.6` })); return; } const X = (q[0] - p[0]) / d, Y = (q[1] - p[1]) / d; g.append(line(p[0], p[1], q[0] - X * 5, q[1] - Y * 5, '', { style: `stroke:var(${w});stroke-width:2.2` }), path(`M${q[0]} ${q[1]}L${q[0] - X * 11 - Y * 5} ${q[1] - Y * 11 + X * 5}L${q[0] - X * 11 + Y * 5} ${q[1] - Y * 11 - X * 5}Z`, '', { style: `fill:var(${w})` })); };
      P.forEach((v, i) => ar(v, i + 1 < P.length ? P[i + 1] : P[mu], 0, i < mu ? '--blue' : '--acc')); for (let v = 0; v < m; v++) { const [X, Y] = Q(v, 134), on = v in at; g.append(s('circle', { cx: X, cy: Y, r: 11, class: !on ? 'fs' : at[v] < mu ? 'fb' : 'fa', opacity: on ? 1 : .25 }), txt(X, Y + 4, v, 'm s mono', { style: on ? 'fill:var(--bg);font-weight:700' : '' })); } const wo = P.slice(0, 7).join(' → ') + ' …';
      view.replaceChildren(g, h('p', { class: 'mono', style: 'font-family:var(--mono);margin:4px 0;font-size:14px' }, wo), h('div', { class: 'read' }, rd(t('oppo'), t('ko', { n: mu })), rd(t('wa'), t('ko', { n: la }), la === m ? 'ok' : '')), msg(t(r === 'zen' ? 's_zen' : r === 'bai' ? (la === 1 ? 's_tome' : 's_bai') : mu >= 5 ? 's_nagai' : mu ? 's_nijo' : 's_wa'))); view.dataset.v = [r, x0, mu, la].join(); if (!u) return; if (r === 'nijo' && mu >= 5) api.done(0); if (la === m) api.done(1);
    }
    draw();
  });

  // 大きな範囲での、しっぽ＋輪の長さと、手間・メモリ
  const MX = {}, meas = (e, sd) => { const key = e + '/' + sd; if (MX[key]) return MX[key]; const m = 10 ** e, f = x => { let z = Math.imul(x ^ (sd * 7919 + 13), 0x9E3779B1); z = Math.imul(z ^ (z >>> 15), 0x85EBCA6B); z ^= z >>> 13; z = Math.imul(z, 0xC2B2AE35); return ((z ^ (z >>> 16)) >>> 0) % m; }, S = new Map(); let x = f(1), i = 0; const x0 = x; while (!S.has(x)) { S.set(x, i++); x = f(x); } const mu = S.get(x), la = i - mu; let a = f(x0), b = f(f(x0)), k = 1; while (a !== b) { a = f(a); b = f(f(b)); k++; } return (MX[key] = { n: i, mu, la, k, c: 3 * k + 2 * mu }); };
  add('cymem', (el, t, api) => {
    let e = 4, sd = 1, u = 0, nb = 0; const view = h('div'), se = {}, F = n => n.toLocaleString('en-US'), by = n => n >= 1e6 ? t('mb', { n: (n / 1e6).toFixed(1) }) : n >= 1000 ? t('kb', { n: Math.round(n / 1000) }) : t('ba', { n }); el.append(slider(t('hirosa'), 2, 9, 1, e, v => t('e' + v), v => { e = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = meas(e, sd), g = svg(480, 168, { 'data-fit': 1, 'aria-label': t('aria') }), W = v => Math.log10(Math.max(1, v)) / 9 * 318, bar = (i, na, v, c) => g.append(txt(4, 26 + i * 40, na, 's'), s('rect', { x: 128, y: 12 + i * 40, width: Math.max(2, W(v)), height: 20, class: c }), txt(Math.min(476, 134 + W(v)), 27 + i * 40, F(Math.round(v)), W(v) > 260 ? 'e s' : 's', W(v) > 260 ? { x: 122 + W(v), style: 'fill:var(--bg);font-weight:700' } : {})); bar(0, t('zenbu'), 10 ** e, 'fs'); bar(1, t('nando'), r.n, 'fa'); bar(2, t('ruto'), Math.sqrt(10 ** e), 'fb'); g.append(line(128, 128, 446, 128, 'ln')); [0, 3, 6, 9].forEach(v => g.append(line(128 + v / 9 * 318, 128, 128 + v / 9 * 318, 133, 'ln'), txt(128 + v / 9 * 318, 148, t('m' + v), 'm s'))); se[e] = 1;
      const tb = h('table', { class: 't' }, h('tr', {}, h('th', {}, t('houhou')), h('th', {}, t('keisan')), h('th', {}, t('memo'))), h('tr', {}, h('td', {}, t('kaku')), h('td', {}, t('kai', { n: F(r.n) })), h('td', {}, by(r.n * 8))), h('tr', {}, h('td', {}, t('usakame')), h('td', {}, t('kai', { n: F(r.c) })), h('td', {}, by(16))));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('betsu'), () => { sd = sd % 40 + 1; u = 1; nb++; draw(); })), tb, msg(t(e >= 8 ? 's_ooki' : e <= 3 ? 's_chii' : 's_naka'))); view.dataset.v = [e, sd, r.n, r.mu, r.la, r.c].join(); if (!u) return; if (e === 9) api.done(0); if (nb >= 3) api.done(1);
    }
    draw();
  });
})();
