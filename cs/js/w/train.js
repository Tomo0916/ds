/* 技術の紹介「電車がぶつからないわけ：1つの区間に、1本だけ」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), tg = (l, on, f) => { const b = btn(l, f, on ? 'on' : ''); b.setAttribute('aria-pressed', on ? 'true' : 'false'); return b; };
  const car = (g, x, y, w, cls) => { g.append(s('rect', { x, y, width: w, height: 20, rx: 5, class: cls })); for (let i = 6; i + 8 < w; i += 14) g.append(s('rect', { x: x + i, y: y + 5, width: 8, height: 6, rx: 1.5, style: 'fill:var(--card)' })); };

  add('railcircuit', (el, t, api) => {
    let k = 0; const F = [0, 0, 0, 0], seen = new Set(), view = h('div'); el.append(row(t('k'), pick([0, 1].map(i => [i, t('k' + i)]), k, v => { k = +v; draw(1); }).el), view);
    function draw(u) {
      const [tr, br, ba, ru] = F, short = tr && !ru, live = !ba && !br, flow = k ? live && short : live && !short, red = k ? flow : !flow, bad = tr && !red, g = svg(480, 230, { 'aria-label': t('aria') }), A = 'ln lna', D = 'ln', T = 92, B = 150;
      /* 届いたら青：電池(左)→上のレール→部品(右)→下のレール。流れたら赤：部品は電池のとなりにあり、車軸を通ったときだけ流れる */
      const src = !ba, up = (x0, x1, on) => g.append(line(x0, T, x1, T, on ? A : D), line(x0, B, x1, B, on ? A : D)), cut = k ? 125 : 330, ax = 225, near = !ba && (short || !k && !br) && !(k && br), far = !k && live && !short;
      const q = br ? 12 : 0; if (k) { up(60, cut - q, near && src); up(cut + q, ax, near && src); up(ax, 420, 0); } else { up(60, ax, near && src); up(ax, cut - q, far); up(cut + q, 420, far); } g.querySelectorAll('line').forEach(e => { e.style.strokeWidth = 5; });
      if (br) [T, B].slice(0, 1).forEach(y => g.append(line(cut - 9, y - 9, cut + 9, y + 9, 'ln lnr'), line(cut + 9, y - 9, cut - 9, y + 9, 'ln lnr')));
      const rx = k ? 60 : 420; g.append(line(60, T, 60, B, near ? A : D)); g.append(s('rect', { x: 32, y: k ? 122 : 101, width: 56, height: 28, rx: 5, class: ba ? 'bxr' : 'bx' }), txt(60, k ? 141 : 120, t('bat'), 'm s' + (ba ? ' r' : ' b')));
      if (!k) g.append(line(420, T, 420, B, far ? A : D)); g.append(s('rect', { x: k ? 14 : 374, y: k ? 74 : 104, width: 92, height: 34, rx: 6, class: flow ? 'bxa' : 'bx' }), txt(rx, k ? 96 : 126, t('rel'), 'm s b'));
      if (tr) { const a = line(ax, T, ax, B, short && live ? A : D); a.style.strokeWidth = 7; g.append(a); [T, B].forEach(y => g.append(s('circle', { cx: ax, cy: y, r: 11, class: 'fk' }))); const e = s('rect', { x: 165, y: 80, width: 120, height: 82, rx: 12, style: 'fill:var(--blue);opacity:.28' }); g.append(e, txt(ax, 186, t('f0'), 'm s b')); }
      if (ru) [160, 195, 270, 305].forEach(x => [T, B].forEach(y => g.append(s('ellipse', { cx: x, cy: y - 5, rx: 14, ry: 3.5, style: 'fill:var(--acc);opacity:.55' }))));
      g.append(s('rect', { x: 200, y: 6, width: 100, height: 46, rx: 23, class: 'bx' }), s('circle', { cx: 226, cy: 29, r: 15, style: `fill:var(${red ? '--rule' : '--ok'})` }), s('circle', { cx: 274, cy: 29, r: 15, style: `fill:var(${red ? '--ng' : '--rule'})` }));
      const w = bad ? 'bad' : br && !red ? 'bad2' : tr ? 's1' : red ? 's2' : k ? 's3' : 's0';
      view.replaceChildren(h('div', { class: 'row' }, ...[0, 1, 2, 3].map(i => tg(t('f' + i), F[i], () => { F[i] ^= 1; draw(1); }))), g, h('div', { class: 'read' }, rd(t('cur'), t(flow ? 'c1' : 'c0')), rd(t('sig'), t(red ? 'r' : 'g'), red ? 'ng' : 'ok')), msg(t(w), bad || w === 'bad2' ? 'ng' : '')); if (!u) return;
      if (bad && k) { seen.add(F.join('')); if (seen.size >= 2) api.done(0); } if (bad && !k) api.done(1);
    }
    draw();
  });

  add('trainatc', (el, t, api) => {
    const S = 1000, AC = .7, BR = .97, VM = 100 / 3.6; let m = 0, x, v, H, end, on, only, top; const view = h('div'); el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, z => { m = +z; reset(); }).el), view);
    const lim = p => Math.sqrt(2 * BR * Math.max(0, S - 10 - p)); function reset() { x = 0; v = 0; H = [[0, 0]]; end = 0; on = 0; only = true; top = 0; draw(); }
    function go(a) {
      if (end) return; if (a !== 1) only = false; on = 0; for (let i = 0; i < 40; i++) { v = Math.max(0, Math.min(VM, v + (a > 0 ? AC : a < 0 ? -BR : 0) * .1)); if (m && v > lim(x)) { v = lim(x); on = 1; } if (v < .15 && a <= 0 || m && x > S - 13) v = 0; x += v * .1; top = Math.max(top, v); H.push([x, v]); if (x > S) { end = 1; break; } }
      draw(); if (!end && !v && x > 0) { if (!m && top >= 60 / 3.6 && S - x <= 150) api.done(0); if (m && only && x > S - 40) api.done(1); }
    }
    function draw() {
      const g = svg(480, 268, { 'aria-label': t('aria') }), X = p => 44 + p / 1150 * 428, Y = q => 184 - q * 3.6 / 110 * 160, see = m || S - x <= 200 || end; [0, 50, 100].forEach(q => g.append(line(44, Y(q / 3.6), 472, Y(q / 3.6), q ? 'lns' : 'ln'), txt(38, Y(q / 3.6) + 5, q, 'e s mono'))); [0, 500, 1000].forEach(p => g.append(txt(X(p), 262, p, 'm s mono'))); g.append(txt(44, 14, t('yax'), 's'), txt(X(750), 262, t('xax'), 'm s'), line(X(S), 24, X(S), 236, 'ln lnr dash'));
      if (m) { let d = ''; for (let p = 0; p <= 990; p += 10) { const q = Math.min(lim(p), 110 / 3.6); d += (d ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(q).toFixed(1); } const c = path(d, 'ln lnr'); c.style.cssText = 'fill:none;stroke-width:2.5'; g.append(c); }
      const q = path(H.filter((_, i) => i % 4 === 0 || i === H.length - 1).map((z, i) => (i ? 'L' : 'M') + X(z[0]).toFixed(1) + ' ' + Y(z[1]).toFixed(1)).join(''), 'ln lnb'); q.style.cssText = 'fill:none;stroke-width:3.5'; g.append(q, s('circle', { cx: X(x), cy: Y(v), r: 6, class: 'fb' }), line(0, 236, 480, 236, 'ln')); car(g, X(x) - 40, 215, 40, 'fb'); if (see) car(g, X(1030), 215, 44, 'fr'); else g.append(s('rect', { x: X(x + 200), y: 206, width: 480 - X(x + 200), height: 29, style: 'fill:var(--rule);opacity:.7' }));
      const w = end ? 's3' : !v && x > 0 ? (m && x > S - 40 ? 's6' : 's4') : on ? 's5' : !x ? 's0' : !m && S - x <= 200 ? 's2' : 's1', B = [[t('a'), 1], [t('c'), 0], [t('b'), -1]].map(([l, a]) => { const b = btn(l, () => go(a), a > 0 ? 'primary' : ''); b.disabled = !!end || (!x && a <= 0); return b; });
      view.replaceChildren(g, h('div', { class: 'row' }, ...B, btn(t('re'), reset, 'sm')), h('div', { class: 'read' }, rd(t('v'), t('kmh', { n: Math.round(v * 3.6) })), rd(t('rest'), see ? t('me', { n: Math.max(0, Math.round(S - x)) }) : t('far'))), msg(t(w), end ? 'ng' : w === 's4' || w === 's6' ? 'ok' : ''));
    }
    reset();
  });

  add('headway', (el, t, api) => {
    let m = 0, kmh = 90, L = 400; const view = h('div'), ls = slider(t('l'), 100, 600, 50, L, v => t('me', { n: v }), v => { L = +v; draw(1); }); el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), slider(t('v'), 40, 100, 10, kmh, v => t('kmh', { n: v }), v => { kmh = +v; draw(1); }).el, ls.el, view);
    const B = v => v * v / 1.4, gap = (k, q) => { const v = k / 3.6; return q === 0 ? Math.ceil(B(v) / L) * L + L : q === 1 ? B(v) + L : B(v) + v + 50; }, tm = (k, q) => (gap(k, q) + 200) / (k / 3.6);
    function draw(u) {
      ls.el.style.opacity = m === 2 ? .4 : 1; const v = kmh / 3.6, G = gap(kmh, m), T = tm(kmh, m), g = svg(480, 184, { 'aria-label': t('aria') }), E = 1270, X = p => p / 1400 * 480, stop = m === 2 ? E - 50 : E - L, Y = q => 100 - q * 3.6 / 100 * 74;
      if (m < 2) { g.append(s('rect', { x: X(E - L), y: 132, width: X(L), height: 14, style: 'fill:var(--ng);opacity:.75' })); for (let p = E; p > -L; p -= L) g.append(line(X(p), 126, X(p), 152, 'ln')); } g.append(line(0, 132, 480, 132, 'ln')); car(g, X(E), 111, X(200), 'fr'); car(g, X(E - G - 200), 111, X(200), 'fb');
      let d = `M0 ${Y(v)}L${X(E - G)} ${Y(v)}`; if (m === 0) { const n = Math.ceil(B(v) / L); let q = v; for (let i = 0; i < n; i++) { const w = Math.min(q, Math.sqrt(1.4 * (n - 1 - i) * L)), a = stop - (n - i) * L, D = B(q) - B(w); for (let j = 0; j <= 12; j++) d += `L${X(a + D * j / 12)} ${Y(Math.sqrt(Math.max(0, q * q - 1.4 * D * j / 12)))}`; if (i < n - 1) d += `L${X(a + L)} ${Y(w)}`; q = w; } } else for (let i = 0; i <= 30; i++) { const r = B(v) * (1 - i / 30); d += `L${X(stop - r)} ${Y(Math.sqrt(1.4 * r))}`; }
      const c = path(d, 'ln lna'); c.style.cssText = 'fill:none;stroke-width:3'; g.append(c, txt(X(E - G / 2), 177, t('me', { n: Math.round(G) }), 'm s b')); g.append(line(X(E - G), 159, X(E), 159, 'ln dash'));
      const best = m === 2 && [40, 50, 60, 70, 80, 90, 100].every(k => tm(k, 2) >= T - 1e-9); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('gap'), t('me', { n: Math.round(G) })), rd(t('tm'), t('sec', { n: T.toFixed(1) })), rd(t('dev'), m === 2 ? t('zero') : t('ko', { n: Math.ceil(10000 / L) }))), msg(t(best ? 's3' : 's' + m)), h('p', { class: 'lbl' }, t('note'))); if (!u) return; if (m === 0 && T <= 40) api.done(0); if (best) api.done(1);
    }
    draw();
  });
})();
