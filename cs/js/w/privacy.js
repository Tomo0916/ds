/* 講座「1人をかくして、みんなを数える」（差分プライバシー） */
(() => {
  const { add, h, s, svg, txt, line, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), f1 = v => v.toLocaleString('ja-JP', { maximumFractionDigits: 1 });

  add('narrowdown', (el, t, api) => {
    /* 2万人の町。町内50、性別2、年れい0〜79、誕生日365 */
    const N = 20000, r = rng(31), P = [...Array(N)].map(() => [Math.floor(r() * 50), Math.floor(r() * 2), Math.floor(r() * 80), Math.floor(r() * 365)]), on = [true, false, false, false]; let ten = false; const tg = h('div', { class: 'row' }), view = h('div'), memo = {}; el.append(tg, view);
    function draw(u) {
      tg.replaceChildren(...on.map((o, i) => { const b = btn(t('c' + i), () => { on[i] = !on[i]; draw(1); tg.children[i].focus(); }, o ? 'on' : ''); b.setAttribute('aria-pressed', String(o)); return b; }), (() => { const b = btn(t('ten'), () => { ten = !ten; draw(1); tg.children[4].focus(); }, 'sm' + (ten ? ' on' : '')); b.setAttribute('aria-pressed', String(ten)); return b; })());
      const key = on.join() + ten, D = memo[key] = memo[key] || (() => { const M = new Map(), ks = P.map(p => on.map((o, i) => !o ? '' : i === 2 && ten ? Math.floor(p[2] / 10) : i === 3 && ten ? Math.floor(p[3] / 31) : p[i]).join()); ks.forEach(k => M.set(k, (M.get(k) || 0) + 1)); return { u: ks.filter(k => M.get(k) === 1).length / N, s: ks.filter(k => M.get(k) < 5).length / N, me: M.get(ks[7]) }; })(), g = svg(480, 74, { 'data-fit': 1, 'aria-label': t('aria', { n: Math.round(D.u * 100) }) });
      g.append(s('rect', { x: 4, y: 26, width: 472, height: 34, rx: 6, class: 'bx' }), s('rect', { x: 4, y: 26, width: Math.max(.1, 472 * D.s), height: 34, rx: 6, style: 'fill:var(--ng);opacity:.4' }), s('rect', { x: 4, y: 26, width: Math.max(.1, 472 * D.u), height: 34, rx: 6, class: 'fr' }), txt(4, 16, t('bar'), 's')); view.replaceChildren(h('div', { class: 'read' }, rd(t('me'), t('nin', { n: D.me.toLocaleString('ja-JP') }), D.me === 1 ? 'ng' : ''), rd(t('uq'), f1(D.u * 100) + '%', D.u > .5 ? 'ng' : D.u < .01 ? 'ok' : '')), g, msg(t(D.u > .5 ? 's2' : D.u > .01 ? 's1' : 's0'), D.u > .5 ? 'ng' : '')); if (!u) return; if (D.u > .9) api.done(0); if (ten && on.every(x => x)) api.done(1);
    }
    draw();
  });

  add('coinask', (el, t, api) => {
    const NS = [10, 100, 1000, 10000, 100000]; let p = 20, k = 1, seed = 1, run = null; const view = h('div'); el.append(slider(t('p'), 0, 60, 5, p, v => v + '%', v => { p = +v; run = null; draw(); }).el, slider(t('n'), 0, 4, 1, k, v => t('nin', { n: NS[v].toLocaleString('ja-JP') }), v => { k = +v; run = null; draw(); }).el, h('div', { class: 'row' }, btn(t('go'), () => { const r = rng(seed++ * 7919), n = NS[k]; let y = 0, ty = 0; for (let i = 0; i < n; i++) { const tr = r() < p / 100; ty += tr; y += r() < .5 ? tr : r() < .5; } run = { y, n, ty }; draw(1); }, 'primary')), view);
    function draw(u) { const e = run ? Math.max(0, (run.y / run.n - .25) * 2) : 0, tr = run ? run.ty / run.n : 0, q = p / 100, sure = q * .75 / (q * .75 + (1 - q) * .25), err = Math.abs(e - tr) * 100, g = svg(480, 112, { 'data-fit': 1, 'aria-label': t('aria') }); [['b0', run ? run.y / run.n : 0, 'fk'], ['b1', e, 'fa'], ['b2', tr, 'fg']].forEach(([n, v, c], i) => { const y = 6 + i * 34; g.append(txt(150, y + 17, t(n), 'e s'), s('rect', { x: 158, y, width: Math.max(.5, v * 280), height: 24, rx: 4, ...(c === 'fk' ? { style: 'fill:var(--sub)' } : { class: c }) }), txt(166 + v * 280, y + 17, run ? (v * 100).toFixed(1) + '%' : '—', 's b')); }); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sure'), Math.round(sure * 100) + '%')), msg(t(!run ? 's0' : run.n >= 1e4 ? 's2' : err > 5 ? 's1' : 's3', { e: err.toFixed(1) }), run && run.n >= 1e4 ? 'ok' : '')); if (!u) return; if (run.n <= 100 && err > 5) api.done(0); if (run.n >= 1e4) api.done(1); }
    draw();
  });

  add('noisydiff', (el, t, api) => {
    let b = 0, R = [], r = rng(4); const view = h('div'), lap = () => { const u = r() - .5; return b * -Math.sign(u) * Math.log(1 - 2 * Math.abs(u)); }, pub = n => { for (let i = 0; i < n; i++) R.push([43 + lap(), 42 + lap()]); }; el.append(slider(t('b'), 0, 10, 1, b, v => v == 0 ? t('zero') : '±' + v, v => { b = +v; R = []; draw(); }).el, h('div', { class: 'row' }, btn(t('go'), () => { pub(1); draw(1); }, 'primary'), btn(t('go100'), () => { pub(1000); draw(1); }), btn(t('re'), () => { R = []; draw(); }, 'sm')), view);
    function draw(u) {
      const n = R.length, av = i => R.reduce((a, x) => a + x[i], 0) / n, d = n ? av(0) - av(1) : 0, se = b * 2 / Math.sqrt(n || 1), g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }), X = v => 240 + (v - 42.5) * 9; if (b) for (const [m, c] of [[42, 'lnb'], [43, 'lna']]) g.append(s('path', { d: 'M' + [...Array(97)].map((_, i) => { const v = 42.5 + (i - 48) / 2; return `${X(v).toFixed(1)} ${(118 - 96 * Math.exp(-Math.abs(v - m) / b) * Math.min(1, 1.6 / Math.sqrt(b))).toFixed(1)}`; }).join('L'), class: 'ln ' + c, style: 'fill:none;stroke-width:3' })); g.append(line(20, 118, 460, 118, 'ln')); [20, 30, 40, 50, 60].forEach(v => { if (X(v) > 10 && X(v) < 470) g.append(txt(X(v), 136, v, 'm s')); }); if (n) { const L = R[n - 1]; for (const [v, c] of [[L[1], 'fb'], [L[0], 'fa']]) { const x = Math.max(24, Math.min(456, X(v))); g.append(s('circle', { cx: x, cy: 118, r: 7, class: c })); } } g.append(txt(8, 14, t('lb'), 's'), txt(472, 14, t('la'), 'e s'));
      const L = R[n - 1], known = n && (b === 0 || se < .25); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('all'), n ? f1(L[0]) : '—'), rd(t('but'), n ? f1(L[1]) : '—'), rd(t(n > 1 ? 'dn' : 'd1', { n: n.toLocaleString('ja-JP') }), n ? f1(d) : '—', known ? 'ng' : '')), msg(t(!n ? 's0' : b === 0 ? 's1' : known ? 's3' : b >= 3 ? 's2' : 's4'), known ? 'ng' : n && b >= 3 ? 'ok' : '')); if (!u) return; if (b === 0) api.done(0); if (b >= 3 && n === 1) api.done(1); if (b >= 3 && known) api.done(2);
    }
    draw();
  });
})();
