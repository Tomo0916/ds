/* 技術の紹介「取引所の注文板：1秒に10万の注文を、公平に並べる」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('orderbook', (el, t, api) => {
    let S, B, side = 0, pr = 101, q = 30, L, id, m, r; const view = h('div'); el.append(row(t('side'), pick([0, 1].map(i => [i, t('s' + i)]), side, v => { side = +v; }).el), slider(t('pr'), 97, 104, 1, pr, v => t('yen', { n: v }), v => { pr = +v; }).el, slider(t('qt'), 10, 200, 10, q, v => t('kabu', { n: v }), v => { q = +v; }).el, view);
    const reset = () => { id = 0; r = rng(5); L = []; const o = (p, n) => ({ id: id++, p, n, me: 0 }); S = [o(101, 20), o(101, 40), o(102, 30), o(102, 10), o(103, 60), o(104, 80)]; B = [o(100, 30), o(100, 20), o(99, 50), o(98, 20), o(98, 40), o(97, 70)]; m = [t('m0')]; draw(); };
    function put(sd, p, n, me) {
      const other = sd ? B : S, mine = sd ? S : B, ok = z => sd ? z.p >= p : z.p <= p, best = () => other.filter(ok).sort((a, b) => (sd ? b.p - a.p : a.p - b.p) || a.id - b.id)[0]; let ppl = 0, tot = 0, hitMe = 0, z; while (n && (z = best())) { const k = Math.min(n, z.n); n -= k; z.n -= k; tot += k; ppl++; if (z.me) hitMe = 1; L.unshift([z.p, k, me || z.me]); if (!z.n) other.splice(other.indexOf(z), 1); } if (n) mine.push({ id: id++, p, n, me }); return { ppl, tot, hitMe, left: n };
    }
    function draw() {
      const cell = (o, a) => h('span', { style: `display:inline-block;margin:2px;padding:2px 5px;border-radius:5px;font-size:13px;font-weight:700;border:2px solid var(${o.me ? '--acc' : a ? '--ng' : '--blue'});background:var(${o.me ? '--accsoft' : '--card'})` }, o.n + (o.me ? ' ' + t('you') : '')), col = (A, p, a) => { const z = A.filter(o => o.p === p).sort((x, y) => x.id - y.id); return (a ? z.slice().reverse() : z).map(o => cell(o, a)); };
      const tb = h('table', { class: 't', 'aria-label': t('aria'), style: 'min-width:0;width:100%;table-layout:fixed' }, h('tr', {}, h('th', { style: 'text-align:right' }, t('sell')), h('th', { style: 'text-align:center;width:64px' }, t('price')), h('th', {}, t('buy'))), ...[104, 103, 102, 101, 100, 99, 98, 97].map(p => h('tr', {}, h('td', { style: 'text-align:right;padding:4px' }, ...col(S, p, 1)), h('td', { style: 'text-align:center;font-weight:700;padding:4px' }, p), h('td', { style: 'padding:4px' }, ...col(B, p, 0)))));
      view.replaceChildren(h('div', { class: 'row' }, btn(t('go'), () => { const x = put(side, pr, q, 1); m = !x.tot ? [t('m1')] : [t(x.left ? 'm3' : 'm2', { n: x.ppl, q: x.tot }), 'ok']; if (!side && x.ppl >= 3) api.done(0); draw(); }, 'primary'), btn(t('oth'), () => {
        const my = [...S, ...B].filter(o => o.me).sort((a, b) => a.id - b.id)[0], sd = my ? +!S.includes(my) : +(r() < .5), p = my ? my.p : sd ? 100 + Math.floor(r() * 3) : 101 - Math.floor(r() * 3), x = put(sd, p, 10 * (1 + Math.floor(r() * 6)), 0); m = x.hitMe ? [t('m4'), 'ok'] : [t('m5')]; draw(); if (x.hitMe) api.done(1);
      }), btn(t('re'), reset, 'sm')), tb, h('p', {}, h('span', { class: 'lbl' }, t('log') + '：'), L.length ? L.slice(0, 4).map(z => t('tr', { p: z[0], q: z[1] })).join('、') : t('none')), msg(...m));
    }
    reset();
  });

  add('callprice', (el, t, api) => {
    let p = 96, b = 0; const D = [[95, 40], [96, 60], [97, 80], [98, 110], [99, 90], [100, 100], [101, 60], [102, 50], [103, 30], [104, 20]], Q = [[95, 10], [96, 30], [97, 40], [98, 60], [99, 80], [100, 90], [101, 110], [102, 80], [103, 60], [104, 40]], view = h('div');
    el.append(slider(t('p'), 95, 104, 1, p, v => t('yen', { n: v }), v => { p = +v; draw(1); }).el, row(t('big'), pick([0, 1, 2].map(i => [i, t('b' + i)]), b, v => { b = +v; draw(1); }).el), view);
    const buy = x => D.reduce((a, [q, n]) => a + (q >= x ? n : 0), 0) + (b === 1 && x <= 104 ? 200 : 0), sel = x => Q.reduce((a, [q, n]) => a + (q <= x ? n : 0), 0) + (b === 2 && x >= 95 ? 200 : 0), can = x => Math.min(buy(x), sel(x));
    function draw(u) {
      const g = svg(480, 236, { 'aria-label': t('aria') }), X = x => 48 + (x - 94.5) / 10 * 420, Y = n => 196 - n / 860 * 176; [0, 200, 400, 600, 800].forEach(n => g.append(line(48, Y(n), 468, Y(n), n ? 'lns' : 'ln'), txt(42, Y(n) + 5, n, 'e s mono')));
      g.append(s('rect', { x: X(p) - 17, y: Y(can(p)), width: 34, height: 196 - Y(can(p)), style: 'fill:var(--ok);opacity:.5' })); [[buy, 'lnb'], [sel, 'lna']].forEach(([f, c]) => { let d = ''; for (let x = 95; x <= 104; x++) d += `${d ? 'L' : 'M'}${X(x - .5)} ${Y(f(x))}L${X(x + .5)} ${Y(f(x))}`; const k = path(d, 'ln ' + c); k.style.cssText = 'fill:none;stroke-width:3.5'; g.append(k); }); for (let x = 95; x <= 104; x++) g.append(txt(X(x), 214, x, 'm s mono' + (x === p ? ' b' : ''))); g.append(txt(468, 232, t('xax'), 'e s'));
      const mx = Math.max(...[...Array(10).keys()].map(i => can(95 + i))), ok = can(p) === mx; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('want'), t('kabu', { n: buy(p) })), rd(t('sell'), t('kabu', { n: sel(p) })), rd(t('can'), t('kabu', { n: can(p) }), ok ? 'ok' : '')), msg(t(ok ? 's2' : buy(p) > sel(p) ? 's0' : 's1'))); if (!u || !ok) return; if (b === 0) api.done(0); if (b === 1) api.done(1);
    }
    draw();
  });

  add('latrace', (el, t, api) => {
    let d = 100, m = 0, w = 200; const view = h('div'), ws = slider(t('w'), 100, 20000, 100, w, v => t('us', { n: v.toLocaleString('en-US') }), v => { w = +v; draw(1); }); el.append(slider(t('d'), 2, 500, 1, d, v => t('km', { n: v }), v => { d = +v; draw(1); }).el, row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), ws.el, view);
    function draw(u) {
      ws.el.style.opacity = m ? 1 : .4; const f = (d - 1) * 5, P = !m ? 1 : f >= w ? 1 : f / w + (1 - f / w) / 2, g = svg(480, 150, { 'aria-label': t('aria') }), mx = Math.max(m ? w * 1.6 : 0, f * 1.5, 40), X = v => 20 + v / mx * 440, o = mx * .12; if (m) for (let i = 0, x = 0; x < mx; i++, x += w) g.append(s('rect', { x: X(x), y: 30, width: Math.max(0, Math.min(X(x + w), 460) - X(x) - 2), height: 74, rx: 4, style: `fill:var(${i % 2 ? '--soft' : '--rule'});opacity:.8` }));
      g.append(line(20, 84, 460, 84, 'ln')); [[o, t('near'), 'fb', 56, 'lnb'], [o + f, t('far'), 'fa', 124, 'lna']].forEach(([v, l, c, y, k]) => { g.append(line(X(v), 84, X(v), y + (y < 84 ? 4 : -14), 'ln ' + k), s('circle', { cx: X(v), cy: 84, r: 7, class: c }), txt(Math.max(66, Math.min(400, X(v))), y, l, 'm s b')); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('diff'), t('us', { n: f.toLocaleString('en-US') })), rd(t('near'), t('win', { n: (P * 100).toFixed(1) })), rd(t('far'), t('win', { n: (100 - P * 100).toFixed(1) }))), msg(t(!m ? 's0' : P === 1 ? 's1' : P <= .52 ? 's3' : 's2'))); if (!u) return; if (!m && d <= 20) api.done(0); if (m && P <= .52) api.done(1);
    }
    draw();
  });
})();
