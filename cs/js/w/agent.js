/* 技術の紹介「道具を使って動くAI」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('toolloop', (el, t, api) => {
    const use = [1, 1]; let k = 0; const view = h('div'), T = [0, 1].map(i => btn(t('t' + i), () => { use[i] = 1 - use[i]; k = 0; draw(); }, 'sm')), go = btn(t('go'), () => { if (k < L().length - 1) { k++; draw(1); } }, 'primary'); el.append(row(t('use'), ...T), h('div', { class: 'row' }, go, btn(t('re'), () => { k = 0; draw(); }, 'sm')), view);
    const L = () => [['user', t('q')], ...(use[0] ? [['ai', t('a0')], ['prog', t('r0')], ['ai', t('a1')], ['prog', t('r1')], ...(use[1] ? [['ai', t('a2')], ['prog', t('r2')]] : []), ['ai', t('ok')]] : [['ai', t('no')]])];
    function draw(u) {
      T.forEach((b, i) => b.setAttribute('aria-pressed', String(!!use[i]))); const A = L(), end = k === A.length - 1; go.disabled = end; let calls = 0, read = 0, sum = 0; A.slice(0, k + 1).forEach(([w, x]) => { if (w === 'ai') { calls++; read += sum; } sum += x.length; });
      const C = { user: ['--rule', '--card'], ai: ['--acc', '--accsoft'], prog: ['--blue', '--bluesoft'] };
      view.replaceChildren(h('div', { role: 'group', 'aria-label': t('aria'), style: 'display:grid;gap:7px;min-height:330px;align-content:start;margin:8px 0' }, ...A.slice(0, k + 1).map(([w, x], i) => h('div', { style: `border-left:5px solid var(${C[w][0]});background:var(${C[w][1]});border-radius:0 9px 9px 0;padding:5px 10px;${w === 'prog' ? 'margin-left:26px' : ''}` }, h('span', { class: 'lbl', style: 'display:block;font-size:12.5px' }, t(w)), h('b', { style: x[0] === '{' ? 'font-family:var(--mono);font-size:13.5px;font-weight:600;overflow-wrap:anywhere' : 'font-weight:600' }, x)))), h('div', { class: 'read' }, rd(t('calls'), t('kai', { n: calls })), rd(t('read'), t('mo', { n: read }))), msg(t(!k ? 'm0' : end ? (use[0] ? (use[1] ? 'm3' : 'm5') : 'm4') : A[k][0] === 'ai' ? 'm1' : 'm2')));
      if (u && end) { if (use[0] && use[1]) api.done(0); if (!use[0]) api.done(1); }
    }
    draw();
  });

  add('chainrate', (el, t, api) => {
    let p = 95, n = 20, c = 0; const view = h('div'), F = v => (v >= 99.95 ? '99.9' : v.toFixed(1)) + '%'; el.append(slider(t('p'), 80, 99.9, .1, p, v => (+v).toFixed(1) + '%', v => { p = +v; draw(1); }).el, slider(t('n'), 1, 100, 1, n, v => t('ho', { n: v }), v => { n = +v; draw(1); }).el, row(t('ck')), h('div', { class: 'row' }, pick([[0, t('c0')], [1, t('c1')]], c, v => { c = +v; draw(1); }).el), view);
    function draw(u) {
      const a = p / 100, b = c ? a + (1 - a) * .9 * a : a, q = b ** n, k = Math.round(q * 100), g = svg(480, 150, { 'aria-label': t('aria') }); for (let i = 0; i < 100; i++) g.append(s('rect', { x: 14 + (i % 20) * 22.8, y: 8 + Math.floor(i / 20) * 27, width: 19, height: 22, rx: 4, style: `fill:var(${i < k ? '--ok' : '--ngbg'});stroke:var(${i < k ? '--ok' : '--ng'});stroke-width:1.2` }));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('all'), F(q * 100), q > .8 ? 'ok' : q < .3 ? 'ng' : ''), ...(c ? [rd(t('one'), (b * 100).toFixed(2) + '%')] : [])), g, msg(t(q > .8 ? 'm0' : q > .3 ? 'm1' : 'm2'))); if (!u) return; if (p >= 95 && q < .1) api.done(0); if (n >= 50 && q >= .9) api.done(1);
    }
    draw();
  });

  add('ctxgrow', (el, t, api) => {
    let n = 12, r = 1000, k = 0; const view = h('div'), num = v => Math.round(v).toLocaleString('en-US'); el.append(slider(t('n'), 1, 40, 1, n, v => t('ho', { n: v }), v => { n = +v; draw(1); }).el, slider(t('r'), 100, 5000, 100, r, v => t('to', { n: num(v) }), v => { r = +v; draw(1); }).el, row(t('k')), h('div', { class: 'row' }, pick([[0, t('k0')], [1, t('k1')]], k, v => { k = +v; draw(1); }).el), view);
    const at = (i, z) => 1500 + 60 * i + (z ? Math.min(3, i) * r + Math.max(0, i - 3) * Math.min(100, r) : i * r);
    function draw(u) {
      const g = svg(480, 200, { 'aria-label': t('aria') }), M = at(40, 0), W = 420 / 40; let sum = 0; [.5, 1].forEach(f => g.append(line(52, 180 - f * 160, 474, 180 - f * 160, 'lns'), txt(47, 185 - f * 160, num(M * f / 1000) + 'k', 'e s'))); g.append(line(52, 180, 474, 180, 'ln'));
      for (let i = 0; i < n; i++) { const v = at(i, k), y = v / M * 160; sum += v; g.append(s('rect', { x: 54 + i * W, y: 180 - y, width: W - 2.5, height: y, style: `fill:var(${k ? '--blue' : '--acc'})` })); }
      let all = 0; for (let i = 0; i < n; i++) all += at(i, 0); view.replaceChildren(h('div', { class: 'read' }, rd(t('sum'), t('to', { n: num(sum) }), sum > 1e6 ? 'ng' : ''), rd(t('last'), t('to', { n: num(at(n - 1, k)) }))), g, msg(t('m' + k))); if (!u) return; if (sum > 1e6) api.done(0); if (k && n === 40 && sum < all / 4) api.done(1);
    }
    draw();
  });

  add('trifecta', (el, t, api) => {
    const on = [1, 1, 0], K = ['p', 'u', 's']; let seen = 0; const view = h('div'), B = K.map((k, i) => btn(t(k), () => { on[i] = 1 - on[i]; draw(1); }, '')); el.append(h('div', { class: 'row' }, ...B), view);
    function draw(d) {
      B.forEach((b, i) => b.setAttribute('aria-pressed', String(!!on[i]))); const n = on[0] + on[1] + on[2], bad = n === 3, g = svg(480, 290, { 'aria-label': t('aria') }), P = [[170, 105], [310, 105], [240, 200]], L = [[95, 40], [385, 40], [240, 262]], C = ['--blue', '--ng', '--acc'];
      P.forEach(([x, y], i) => g.append(s('circle', { cx: x, cy: y, r: 86, style: `fill:var(${C[i]});fill-opacity:${on[i] ? .2 : .03};stroke:var(${C[i]});stroke-width:${on[i] ? 2.5 : 1.2};${on[i] ? '' : 'stroke-dasharray:5 5'}` })));
      [[132, 88], [348, 88], [240, 236]].forEach(([x, y], i) => g.append(txt(x, y, t(K[i]), 'm b s', { style: on[i] ? '' : 'opacity:.55' }), txt(x, y + 18, t(K[i] + '1'), 'm s', { style: `font-size:11px${on[i] ? '' : ';opacity:.55'}` })));
      if (bad) g.append(s('circle', { cx: 240, cy: 138, r: 21, style: 'fill:var(--ng)' }), txt(240, 146, '!', 'm b', { style: 'fill:var(--card);font-size:23px' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r'), t(bad ? 'bad' : 'good'), bad ? 'ng' : 'ok')), msg(t(bad ? 'm0' : n < 2 ? 'm4' : !on[0] ? 'm1' : !on[2] ? 'm2' : 'm3'))); if (!d) return; if (bad) { seen = 1; api.done(0); } if (n === 2 && seen) api.done(1);
    }
    draw();
  });
})();
