/* 技術の紹介「自動運転」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), sm = x => h('p', { class: 'lbl', style: 'margin:.4em 0 0' }, x);

  add('stopdist', (el, t, api) => {
    const MU = [.7, .4, .1]; let v = 60, d = 60, w = 0, r = 0, miss = ''; const view = h('div');
    el.append(slider(t('v'), 20, 120, 10, v, n => t('kmh', { n }), n => { v = +n; draw(1); }).el, slider(t('d'), 10, 150, 5, d, n => t('me', { n }), n => { d = +n; draw(1); }).el, row(t('w'), pick([[0, t('w0')], [1, t('w1')]], 0, n => { w = +n; draw(1); }).el), row(t('r'), pick([0, 1, 2].map(i => [i, t('r' + i)]), 0, n => { r = +n; draw(1); }).el), view);
    function draw(u) {
      const m = v / 3.6, A = m * (w ? .3 : 1), a = MU[r] * 9.8, B = m * m / 2 / a, T = A + B, left = d - T, vh = left >= 0 ? 0 : d <= A ? v : Math.sqrt(m * m - 2 * a * (d - A)) * 3.6, L = 160, X = x => 24 + Math.min(x, L) / L * 432, g = svg(480, 150, { 'aria-label': t('aria') });
      g.append(line(24, 92, 456, 92, 'ln')); for (let x = 0; x <= 150; x += 50) g.append(line(X(x), 92, X(x), 99, 'ln'), txt(X(x), 116, t('me', { n: x }), 'm s'));
      g.append(s('rect', { x: X(0), y: 62, width: Math.max(1, X(A) - X(0)), height: 26, class: 'fa' }), s('rect', { x: X(A), y: 62, width: Math.max(0, X(T) - X(A)), height: 26, class: 'fb' }));
      g.append(line(X(d), 34, X(d), 92, 'ln dash'), s('circle', { cx: X(d), cy: 18, r: 6, class: left >= 0 ? 'fg' : 'fr' }), s('path', { d: `M${X(d) - 8} 38a8 10 0 0 1 16 0z`, class: left >= 0 ? 'fg' : 'fr' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tot'), t('me', { n: T.toFixed(0) })), rd(t('hit'), left >= 0 ? t('no') : t('kmh', { n: vh.toFixed(0) }), left >= 0 ? 'ok' : 'ng')), msg(left >= 0 ? t('m0', { n: left.toFixed(0) }) : t('m1', { n: vh.toFixed(0) })));
      if (!u) return; const k = d + ',' + r; if (v === 60 && !w && left < 0) { miss = k; api.done(0); } else if (v === 60 && w && left >= 0 && miss === k) api.done(1); else if (v !== 60) miss = '';
    }
    draw();
  });

  add('fusesens', (el, t, api) => {
    const S = [[4, 1.2, 2.2], [12, 1.2, 2.2], [20, 9, 2.5]], C = ['--acc', '--blue', '--ok']; let w = 0, on = [1, 1, 1], seed = 5; const view = h('div');
    const B = [0, 1, 2].map(i => btn(t('s' + i), () => { on[i] = 1 - on[i]; draw(1); }, 'sm')); el.append(row(t('w'), pick([0, 1, 2].map(i => [i, t('w' + i)]), 0, v => { w = +v; draw(1); }).el), row(t('u'), ...B), h('div', { class: 'row' }, btn(t('g'), () => { seed++; draw(1); }, 'sm')), view);
    function draw(u) {
      B.forEach((b, i) => { b.setAttribute('aria-pressed', String(!!on[i])); b.classList.toggle('on', !!on[i]); });
      const R = rng(seed * 977), N = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R()), Z = [0, 1, 2].map(() => Math.max(-1.8, Math.min(1.8, N()))), sg = S[w], x = sg.map((q, i) => 40 + q * Z[i]), I = [0, 1, 2].filter(i => on[i]), W = sg.map((q, i) => on[i] ? 1 / q / q : 0), sum = W.reduce((a, b) => a + b, 0), ans = sum ? W.reduce((a, q, i) => a + q * x[i], 0) / sum : 0, se = sum ? 1 / Math.sqrt(sum) : 0;
      const X = m => 20 + (m - 10) / 60 * 440, y0 = 196, g = svg(480, 236, { 'aria-label': t('aria') }), curve = (m, q, cls) => { let d = ''; for (let a = 10; a <= 70; a += .2) d += (a > 10 ? 'L' : 'M') + X(a).toFixed(1) + ' ' + (y0 - 150 * Math.pow(.9 / q, .55) * Math.exp(-((a - m) ** 2) / 2 / q / q)).toFixed(1); return s('path', { d, style: cls }); };
      g.append(line(20, y0, 460, y0, 'ln')); for (let a = 10; a <= 70; a += 10) g.append(txt(X(a), 216, t('me', { n: a }), 'm s')); g.append(line(X(40), 18, X(40), y0, 'ln dash'));
      I.forEach(i => { g.append(curve(x[i], sg[i], `fill:none;stroke:var(${C[i]});stroke-width:2.4`), s('circle', { cx: X(x[i]), cy: y0, r: 5, style: `fill:var(${C[i]})` })); }); if (I.length > 1) g.append(curve(ans, se, 'fill:var(--ink);fill-opacity:.16;stroke:var(--ink);stroke-width:3'));
      const tb = h('table', { class: 't', style: 'min-width:0;width:100%' }, h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, t('an')), h('th', {}, t('e')), h('th', {}, t('wt')))), h('tbody', {}, ...I.map(i => h('tr', {}, h('td', {}, h('span', { style: `display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:7px;background:var(${C[i]})` }), t('s' + i)), h('td', {}, t('me', { n: x[i].toFixed(1) })), h('td', {}, t('me', { n: sg[i].toFixed(1) })), h('td', {}, t('pc', { n: Math.round(W[i] / sum * 100) })))), I.length > 1 ? h('tr', {}, h('td', {}, h('b', {}, t('f'))), h('td', {}, h('b', {}, t('me', { n: ans.toFixed(1) }))), h('td', {}, h('b', { class: 'ok' }, t('me', { n: se.toFixed(1) }))), h('td', {}, t('pc', { n: 100 }))) : ''));
      view.replaceChildren(g, tb, msg(t(!I.length ? 'm3' : I.length === 1 ? 'm0' : w === 2 && on[1] && on[2] ? 'm2' : 'm1')), sm(t('note')));
      if (!u || w !== 2) return; if (I.length === 1 && on[1]) api.done(0); if (I.length === 3) api.done(1);
    }
    draw();
  });

  add('pedplan', (el, t, api) => {
    const K = [20, 5, .1], WV = [10, 100, 1000, 10000], c = [0, 0, 0]; let w = 1; const view = h('div'), B = K.map((_, i) => btn(t('c' + i), () => { c[i] = 1 - c[i]; draw(1); }, 'sm'));
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('c')), ...B), slider(t('w'), 0, 3, 1, w, v => t('wn', { n: WV[v].toLocaleString('en') }), v => { w = +v; draw(1); }).el, view);
    function draw(u) {
      B.forEach((b, i) => { b.setAttribute('aria-pressed', String(!!c[i])); b.classList.toggle('on', !!c[i]); }); let o = .02 / .98; K.forEach((k, i) => { if (c[i]) o *= k; }); const p = o / (1 + o), W = WV[w], Q = [p * W, 2 + p * W * .1, 8 + p * W * .005], best = Q.indexOf(Math.min(...Q)), M = Math.max(...Q), risky = p > .25 && best !== 2 && w === 0;
      view.replaceChildren(h('div', { class: 'read' }, rd(t('p'), t('pc', { n: p < .1 ? (p * 100).toFixed(1) : Math.round(p * 100) }), p > .25 ? 'ng' : ''), rd(t('a'), t('a' + best), risky ? 'ng' : 'ok')), h('div', { role: 'group', 'aria-label': t('aria') }, h('span', { class: 'lbl' }, t('q')), ...Q.map((q, i) => h('div', { style: 'margin:8px 0' }, h('div', { style: 'display:flex;justify-content:space-between' }, h('span', { style: i === best ? 'font-weight:700' : '' }, t('a' + i)), h('b', { class: 'mono' }, q < 100 ? q.toFixed(1) : Math.round(q).toLocaleString('en'))), h('div', { style: 'height:20px;border-radius:6px;background:var(--soft);overflow:hidden' }, h('div', { style: `height:100%;width:${Math.max(.6, q / M * 100)}%;background:var(${i === best ? '--ok' : '--blue'})` }))))), msg(t(risky ? 'm3' : 'm' + best)), sm(t('note')));
      if (!u) return; if (best === 2) api.done(0); if (risky) api.done(1);
    }
    draw();
  });

  add('provesafe', (el, t, api) => {
    const F = [1.09, 77, 190].map(x => x / 1.609344e8); let k = 0, v = 14; const view = h('div'), km = v => Math.pow(10, 4 + v / 4), two = x => Number(x.toPrecision(2)), f = n => n >= 9.9e7 ? t('u1', { n: two(n / 1e8).toLocaleString('en') }) : t('u0', { n: two(n / 1e4).toLocaleString('en') });
    el.append(row(t('t'), pick([0, 1, 2].map(i => [i, t('t' + i)]), 0, n => { k = +n; draw(1); }).el), slider(t('k'), 0, 24, 1, v, n => f(km(n)), n => { v = +n; draw(1); }).el, view);
    function draw(u) {
      const n = km(v), p = Math.exp(-F[k] * n), Y = n / (100 * 24 * 365 * 25 * 1.609344), X = a => 46 + a / 24 * 414, y = q => 186 - q * 160, g = svg(480, 226, { 'aria-label': t('aria') }); [0, 8, 16, 24].forEach(a => g.append(line(X(a), 26, X(a), 186, 'lns'), txt(X(a), 206, f(km(a)), (a === 24 ? 'e' : a ? 'm' : '') + ' s'))); [0, .5, 1].forEach(q => g.append(line(46, y(q), 460, y(q), q ? 'lns' : 'ln'), txt(40, y(q) + 4, t('pc', { n: q * 100 }), 'e s')));
      let d = ''; for (let a = 0; a <= 24; a += .2) d += (a ? 'L' : 'M') + X(a).toFixed(1) + ' ' + y(Math.exp(-F[k] * km(a))).toFixed(1); g.append(line(46, y(.05), 460, y(.05), 'ln lng dash'), txt(52, y(.05) - 5, t('l5'), 's hl'), s('path', { d, style: 'fill:none;stroke:var(--blue);stroke-width:3' }), s('circle', { cx: X(v), cy: y(p), r: 8, class: p < .05 ? 'fg' : 'fa' }));
      const P = p < .001 ? t('lt') : t('pc', { n: p < .1 ? (p * 100).toFixed(1) : Math.min(99, Math.round(p * 100)) }), yr = Y >= 1 ? t('yy', { n: two(Y).toLocaleString('en') }) : t('dd', { n: Math.max(1, Math.round(Y * 365)) });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('p'), P, p < .05 ? 'ok' : 'ng'), rd(t('y'), yr)), msg(p < .05 ? t('m1') : t('m0', { n: p < .1 ? (p * 100).toFixed(1) : Math.min(99, Math.round(p * 100)) }))); if (!u || p >= .05) return; if (k === 0) api.done(0); if (k === 1) api.done(1);
    }
    draw();
  });
})();
