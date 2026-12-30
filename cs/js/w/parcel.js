/* 技術の紹介「荷物が、翌日に届くわけ」 */
(() => {
  const { add, h, s, svg, txt, line, box, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('hubnet', (el, t, api) => {
    const C = 800; let n = 12, p = 20, m = 0; const view = h('div'); el.append(slider(t('n'), 4, 80, 1, n, v => t('nn', { n: v }), v => { n = +v; draw(1); }).el, slider(t('p'), 10, 800, 10, p, v => t('ko', { n: v }), v => { p = +v; draw(1); }).el, row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), view);
    function draw(u) {
      const g = svg(480, 290, { 'aria-label': t('aria') }), X = i => { const a = i / n * 2 * Math.PI - Math.PI / 2; return [240 + 128 * Math.cos(a), 145 + 128 * Math.sin(a)]; }, D = n * (n - 1) * Math.ceil(p / C), H = 2 * n * Math.ceil(p * (n - 1) / C), tot = n * (n - 1) * p, T = [D, H];
      if (m) for (let i = 0; i < n; i++) { const l = line(...X(i), 240, 145, 'lna'); l.style.strokeWidth = Math.min(9, 1.2 + p * (n - 1) / C * 1.2); g.append(l); } else for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const l = line(...X(i), ...X(j), 'lnb'); l.style.strokeWidth = n > 40 ? .4 : n > 20 ? .7 : 1.2; g.append(l); }
      for (let i = 0; i < n; i++) { const [x, y] = X(i); g.append(s('circle', { cx: x, cy: y, r: n > 40 ? 4 : 7, class: 'fb', style: 'stroke:var(--card);stroke-width:1.5' })); } if (m) g.append(s('circle', { cx: 240, cy: 145, r: 17, class: 'fa' }));
      const f = Math.round((m ? 2 * tot : tot) / (T[m] * C) * 100); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tr'), t('dai', { n: T[m] }), T[m] <= T[1 - m] ? 'ok' : 'ng'), rd(t('fill'), t('pc', { n: f })), rd(t('oth'), t('dai', { n: T[1 - m] }))), msg(t(m ? (H <= D ? 's1' : 's3') : D <= H ? 's2' : 's0'))); if (!u) return; if (m && H <= D / 10) api.done(0); if (!m && D < H) api.done(1);
    }
    draw();
  });

  add('beltout', (el, t, api) => {
    const W = 50; let v = 1, d = 0; const view = h('div'); el.append(slider(t('v'), .5, 2.5, .25, v, x => t('vv', { n: x }), x => { v = +x; draw(1); }).el, slider(t('d'), 0, 160, 5, d, x => t('dd', { n: x }), x => { d = +x; draw(1); }).el, view);
    function draw(u) {
      const go = v * 50, off = Math.round(go - d), ok = Math.abs(off) <= W - 20, g = svg(480, 220, { 'aria-label': t('aria') }), K = 1.35, X = c => 280 + c * K; g.append(s('rect', { x: 6, y: 34, width: 468, height: 56, class: 'fk' })); for (let c = -200; c <= 130; c += 80) g.append(s('rect', { x: X(c) - 48, y: 39, width: 96, height: 46, rx: 5, class: 'bxs bx' }));
      g.append(s('rect', { x: X(-W), y: 90, width: 2 * W * K, height: 96, class: ok ? 'bxg bx' : 'bx' }), txt(X(0), 206, t('ent'), 'm s')); [[6, X(-W)], [X(W), 474]].forEach(([a, b]) => { if (b > a) g.append(s('rect', { x: a, y: 90, width: b - a, height: 9, class: 'fs' })); });
      const pk = (x, y, o) => { const q = s('rect', { x: X(x) - 20 * K, y: y - 17, width: 40 * K, height: 34, rx: 4, class: 'fa' }); q.style.opacity = o; g.append(q); }, ye = ok ? 142 : 74; pk(-d, 62, .35); const l = line(X(-d), 62, X(off), ye, 'ln dash'); g.append(l); pk(off, ye, 1); g.append(line(X(-d), 14, X(-d), 34, 'lna'), txt(Math.max(40, X(-d)), 11, '▼', 'm ac'));
      const cap = v / .8 * 3600; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('off'), t('cm', { n: (off > 0 ? '+' : off < 0 ? '−' : '') + Math.abs(off) }), ok ? 'ok' : 'ng'), rd(t('cap'), t('ko', { n: Math.round(cap / 100) * 100 }))), msg(t(ok ? 's0' : off > 0 ? 's1' : 's2'), ok ? 'ok' : 'ng')); if (!u || !ok) return; if (v === 1 || cap >= 1e4) api.done(0); if (cap >= 1e4) api.done(1);
    }
    draw();
  });

  add('twopass', (el, t, api) => {
    let sd = 1, L, B, k, first, last; const view = h('div'); el.append(view);
    const re = () => { const r = rng(sd * 31), S = new Set(); while (S.size < 14) S.add(Math.floor(r() * 100)); L = [...S]; B = null; k = 0; first = last = null; draw(); }, f2 = v => String(v).padStart(2, '0');
    const put = d => () => { B = Array.from({ length: 10 }, () => []); L.forEach(v => B[d ? Math.floor(v / 10) : v % 10].push(v)); if (k === 0) first = d; last = d; k++; draw(); };
    function draw() {
      const g = svg(480, 236, { 'aria-label': t('aria') }), card = (x, y, v) => { const b = box(x, y, 38, 24, 'bxa'); g.append(b, txt(x + 19, y + 17, f2(v), 'm mono')); }; for (let i = 0; i < 10; i++) { g.append(line(6 + i * 47, 36, 6 + i * 47, 206, 'ln'), line(6 + i * 47, 206, 48 + i * 47, 206, 'ln'), line(48 + i * 47, 36, 48 + i * 47, 206, 'ln'), txt(27 + i * 47, 226, i, 'm mono')); if (B) B[i].forEach((v, j) => card(8 + i * 47, 40 + j * 27, v)); }
      const ok = !B && k && L.every((v, i) => !i || L[i - 1] < v), b0 = btn(t('d0'), put(0), k ? '' : 'primary'), b1 = btn(t('d1'), put(1), ''), c = btn(t('col'), () => { L = B.flat(); B = null; const good = L.every((v, i) => !i || L[i - 1] < v); if (k === 2 && good) api.done(0); if (k === 2 && first === 1 && last === 0 && !good) api.done(1); draw(); }, 'primary'); b0.disabled = b1.disabled = !!B || ok; c.disabled = !B;
      view.replaceChildren(h('div', { class: 'lbl' }, t('now')), h('div', { style: 'display:flex;flex-wrap:wrap;gap:.3em;font-family:var(--mono);min-height:2.1em' }, ...(B ? [] : L).map(v => h('span', { style: 'border:1px solid var(--line);border-radius:5px;padding:.1em .45em' }, f2(v)))), g, h('div', { class: 'row' }, b0, b1), h('div', { class: 'row' }, c, btn(t('re'), () => { sd++; re(); }, 'sm')), h('div', { class: 'read' }, rd(t('cnt'), t('ti', { n: k }))), msg(t(B ? 's1' : !k ? 's0' : ok ? 's3' : k === 2 && first === 1 && last === 0 ? 's4' : 's2'), ok ? 'ok' : ''));
    }
    re();
  });
})();
