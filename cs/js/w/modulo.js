/* 単元「余りの計算」：輪の上を歩く、くり返し2乗、マイナスの余り */
(() => {
  const { add, h, s, svg, txt, line, arrow, path, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), gcd = (a, b) => b ? gcd(b, a % b) : a;

  add('stepclock', (el, t, api) => {
    let n = 12, k = 8; const view = h('div'), full = new Set(), p13 = new Set(); let sk; const box = h('div');
    const mk = () => { k = Math.min(k, n - 1); sk = slider(t('k'), 1, n - 1, 1, k, v => t('nv', { n: v }), v => { k = v; draw(); }); box.replaceChildren(sk.el); };
    el.append(slider(t('n'), 5, 24, 1, n, v => t('nv', { n: v }), v => { n = v; mk(); draw(); }).el, box, view); mk();
    function draw() {
      const g = gcd(n, k), m = n / g, S = svg(400, 330, { 'aria-label': t('aria'), style: 'max-width:440px;margin:0 auto;display:block' }), P = i => { const a = -Math.PI / 2 + i / n * 2 * Math.PI; return [200 + 128 * Math.cos(a), 165 + 128 * Math.sin(a)]; }, on = new Set();
      S.append(s('circle', { cx: 200, cy: 165, r: 128, style: 'fill:none;stroke:var(--rule);stroke-width:2' })); let c = 0; for (let i = 0; i < m; i++) { on.add(c); const [x, y] = P(c), e = (c + k) % n, [u, v] = P(e), d = Math.hypot(u - x, v - y) || 1; if (m > 1) S.append(arrow(x + (u - x) / d * 15, y + (v - y) / d * 15, u - (u - x) / d * 16, v - (v - y) / d * 16, 'ln lna', 'fa')); c = e; }
      for (let i = 0; i < n; i++) { const [x, y] = P(i); S.append(s('circle', { cx: x, cy: y, r: 13, style: `fill:var(${on.has(i) ? '--acc' : '--card'});stroke:var(--line);stroke-width:2` }), s('text', { x, y: y + 5, class: 'm b s', style: on.has(i) ? 'fill:#16181d' : '' }, i)); }
      if (n === 12 && m === 12) { full.add(k); if (full.size > 1) api.done(0); } if (n === 12 && m === 4) api.done(1); if (n === 13) { p13.add(k); if (p13.size > 2) api.done(2); }
      view.replaceChildren(h('div', { class: 'read' }, rd(t('stops'), t('sv', { a: m, n }), m === n ? 'ok' : '')), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(m === n ? 'all' : 'some', { a: m, n, k, g })));
    }
    draw();
  });

  const mulmod = (a, b, n) => a * b % n;
  add('powmod', (el, t, api) => {
    let a = 3, e = 200, n = 7; const view = h('div'), one = new Set(), pr = v => { for (let d = 2; d * d <= v; d++) if (v % d === 0) return false; return v > 1; };
    el.append(slider(t('a'), 2, 50, 1, a, v => t('nv', { n: v }), v => { a = v; draw(); }).el, slider(t('e'), 1, 1000, 1, e, v => t('nv', { n: v }), v => { e = v; draw(); }).el, slider(t('n'), 2, 101, 1, n, v => t('nv', { n: v }), v => { n = v; draw(); }).el, view);
    function draw() {
      const R = []; let b = a % n, r = 1, q = e, i = 1, c = 0; while (q) { const u = q & 1; if (u) { r = mulmod(r, b, n); c++; } R.push([i, b, u]); q >>= 1; if (q) { b = mulmod(b, b, n); c++; } i *= 2; } c--; if (e === 1000) api.done(0); if (pr(n) && e === n - 1 && r === 1 && a % n) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(`${a}^${e} % ${n} =`, r % n), rd(t('slow'), t('times', { n: e - 1 })), rd(t('fast'), t('times', { n: Math.max(0, c) }), 'ok')), h('div', { class: 'scroll' }, h('table', { class: 't mono' }, h('thead', {}, h('tr', {}, h('th', {}, t('h0')), h('th', {}, t('h1')), h('th', {}, t('h2')))), h('tbody', {}, ...R.map(([x, y, u]) => h('tr', { style: u ? 'background:var(--accsoft)' : '' }, h('td', { html: `${a}<sup>${x}</sup>` }), h('td', {}, y), h('td', {}, u ? h('b', {}, '✓ ' + t('yes')) : '–')))))), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t('bin', { e, b: e.toString(2) }), ' ', t('more')));
    }
    draw();
  });

  add('negmod', (el, t, api) => {
    let a = -1, n = 7; const view = h('div'); el.append(slider(t('a'), -20, 20, 1, a, v => t('nv', { n: v }), v => { a = v; draw(); }).el, slider(t('n'), 3, 10, 1, n, v => t('nv', { n: v }), v => { n = v; draw(); }).el, view);
    function draw() {
      const p = ((a % n) + n) % n, j = a % n + 0, S = svg(720, 170, { 'aria-label': t('aria') }), X = v => 360 + v * 15.6; S.append(line(X(-21.5), 90, X(21.5), 90, 'ln')); for (let v = -21; v <= 21; v++) { const m = v % n === 0; S.append(line(X(v), m ? 74 : 84, X(v), m ? 106 : 96, m ? 'ln' : 'lns')); if (m) S.append(txt(X(v), 126, v < 0 ? '−' + -v : v, 'm s b mono')); }
      const arc = (f, y, c, k) => { if (f === a) return; S.append(path(`M${X(f)},90 C${X(f)},${y} ${X(a)},${y} ${X(a)},90`, 'ln ' + c)); S.append(txt((X(f) + X(a)) / 2, y < 90 ? y + 12 : y - 4, k, 'm b ' + (c === 'lng' ? 'g' : 'r'))); }; arc(Math.floor(a / n) * n, 26, 'lng', p); arc(Math.trunc(a / n) * n, 162, 'lnr', j < 0 ? '−' + -j : j); S.append(s('circle', { cx: X(a), cy: 90, r: 8, style: 'fill:var(--acc);stroke:var(--card);stroke-width:2' }));
      if (p !== j) api.done(0); if (a < 0 && p === j) api.done(1); const f = v => v < 0 ? '−' + -v : String(v);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('py'), f(p), 'ok'), rd(t('js'), f(j), j < 0 ? 'ng' : 'ok')), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5em' }, p === j ? t(p ? 'same' : 'zero') : t('diff') + ' ' + t('out', { v: f(j) })));
    }
    draw();
  });
})();
