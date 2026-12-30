/* 講座「平均だけでは、わからない：ばらつき」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 正規分布の外がわの割合（1.2e-7 の相対誤差の近似式） */
  const upper = z => { const x = Math.abs(z) / Math.SQRT2, u = 1 / (1 + .5 * x), r = u * Math.exp(-x * x - 1.26551223 + u * (1.00002368 + u * (.37409196 + u * (.09678418 + u * (-.18628806 + u * (.27886807 + u * (-1.13520398 + u * (1.48851587 + u * (-.82215223 + u * .17087277))))))))) / 2; return z >= 0 ? r : 1 - r; };

  add('outlier1', (el, t, api) => {
    const B = [10, 15, 20, 20, 25, 25, 30, 35, 40]; let v = 30; const view = h('div'); el.append(slider(t('v'), 5, 240, 5, v, n => t('min', { n }), x => { v = +x; draw(1); }).el, view);
    function draw(u) {
      const A = [...B, v].sort((a, b) => a - b), m = A.reduce((a, b) => a + b, 0) / 10, md = (A[4] + A[5]) / 2, sd = Math.sqrt(A.reduce((a, b) => a + (b - m) ** 2, 0) / 10), X = x => 20 + x / 240 * 440, g = svg(480, 170, { 'aria-label': t('aria') }), seen = {};
      g.append(s('rect', { x: X(Math.max(0, m - sd)), y: 34, width: X(m + sd) - X(Math.max(0, m - sd)), height: 86, style: 'fill:var(--accsoft)' }), line(20, 120, 460, 120, 'ln')); for (let k = 0; k <= 240; k += 60) g.append(line(X(k), 120, X(k), 126, 'ln'), txt(X(k), 142, k, 'm s')); [...B.map(x => [x, 0]), [v, 1]].forEach(([x, o]) => { const c = seen[x] = (seen[x] || 0) + 1; g.append(s('circle', { cx: X(x), cy: 113 - (c - 1) * 11, r: 4.8, style: `fill:var(${o ? '--acc' : '--blue'})` })); });
      const near = X(m) - X(md) < 90, mx = Math.min(X(m), 380); g.append(line(X(m), 30, X(m), 120, 'ln lna'), line(X(md), 50, X(md), 120, 'ln lnb dash'), txt(mx + 5, 26, `${t('mean')} ${t('min', { n: m.toFixed(1) })}`, 's b ac'), txt(near ? X(md) - 6 : X(md) + 5, 160, `${t('med')} ${t('min', { n: md })}`, 's b'));
      const all = B.every(x => x < m) ; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mean'), t('min', { n: m.toFixed(1) })), rd(t('med'), t('min', { n: md })), rd(t('sd'), t('min', { n: sd.toFixed(1) }))), msg(t(all ? 'm2' : m - md > 5 ? 'm1' : 'm0', { n: m.toFixed(1) }))); if (!u) return; if (all) api.done(0); if (sd < 10) api.done(1);
    }
    draw();
  });

  add('bellsum', (el, t, api) => {
    const D = [[1, 1, 1, 1, 1, 1], [1, 0, 0, 0, 0, 1], [9, 0, 0, 0, 0, 1]].map(a => { const z = a.reduce((x, y) => x + y, 0); return a.map(x => x / z); }); let k = 0, n = 1; const view = h('div'); el.append(row(t('k'), pick([0, 1, 2].map(i => [i, t('k' + i)]), k, v => { k = +v; draw(1); }).el), slider(t('n'), 1, 200, 1, n, v => t('ko', { n: v }), v => { n = +v; draw(1); }).el, view);
    function draw(u) {
      let P = [1]; for (let i = 0; i < n; i++) { const Q = new Array(P.length + 5).fill(0); P.forEach((p, a) => D[k].forEach((q, b) => { Q[a + b] += p * q; })); P = Q; } const mu = D[k].reduce((a, q, i) => a + q * (i + 1), 0) * n, V = D[k].reduce((a, q, i) => a + q * (i + 1) ** 2, 0) - (mu / n) ** 2, sd = Math.sqrt(V * n), st = k ? 5 : 1, pdf = x => st * Math.exp(-((x - mu) ** 2) / 2 / sd / sd) / sd / Math.sqrt(2 * Math.PI);
      const lo = mu - 4 * sd - 1, hi = mu + 4 * sd + 1, X = x => 16 + (x - lo) / (hi - lo) * 448, mx = Math.max(...P, pdf(mu)), Y = p => 176 - p / mx * 152, g = svg(480, 206, { 'aria-label': t('aria') }); let inn = 0, gap = 0; const w = Math.max(1.5, 448 / (hi - lo) * st * .82);
      P.forEach((p, i) => { const x = i + n; if ((i % st) === 0) gap = Math.max(gap, Math.abs(p - pdf(x)) / mx); if (Math.abs(x - mu) <= 2 * sd + 1e-9) inn += p; if (p < 1e-7 || x < lo || x > hi) return; g.append(s('rect', { x: X(x) - w / 2, y: Y(p), width: w, height: 176 - Y(p), style: `fill:var(--acc);opacity:${Math.abs(x - mu) <= 2 * sd + 1e-9 ? .85 : .4}` })); });
      let d = ''; for (let i = 0; i <= 120; i++) { const x = lo + (hi - lo) * i / 120; d += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(pdf(x)).toFixed(1)}`; } g.append(line(16, 176, 464, 176, 'ln'), s('path', { d, fill: 'none', style: 'stroke:var(--blue);stroke-width:2.5' })); [-2, -1, 0, 1, 2].forEach(z => { const x = mu + z * sd; g.append(line(X(x), 176, X(x), 182, 'ln'), txt(X(x), 198, x.toFixed(n * V > 100 ? 0 : 1), 'm s' + (z ? '' : ' b'))); });
      const ok = gap < .06 && n > 4; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mean'), mu.toFixed(1)), rd(t('sd'), sd.toFixed(1)), rd(t('in'), (inn * 100).toFixed(1) + '%')), msg(t(n === 1 || gap >= .15 ? 'm0' : ok ? 'm2' : 'm1'))); if (!u) return; if (ok && k === 1) api.done(0); if (ok && k === 2) api.done(1);
    }
    draw();
  });

  add('specsig', (el, t, api) => {
    let sg = .05, c = 0, base = {}; const view = h('div'), f2 = v => (+v).toFixed(3).replace(/0$/, ''); el.append(slider(t('s'), .015, .1, .005, sg, v => t('mm', { n: (+v).toFixed(3) }), v => { sg = +v; draw(1); }).el, slider(t('c'), 0, .1, .01, c, v => t('mm', { n: (+v).toFixed(2) }), v => { c = +v; draw(1); }).el, view);
    function draw(u) {
      const bad = (upper((.1 - c) / sg) + upper((.1 + c) / sg)) * 1e6, X = x => 240 + x * 900, H = 146 * Math.min(1, .032 / sg + .18), Y = x => 164 - H * Math.exp(-((x - c) ** 2) / 2 / sg / sg), g = svg(480, 206, { 'aria-label': t('aria') }), area = (a, b, col) => { let d = `M${X(a)} 164`; for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80; d += `L${X(x).toFixed(1)} ${Y(x).toFixed(1)}`; } g.append(s('path', { d: d + `L${X(b)} 164Z`, style: `fill:var(${col})` })); };
      area(-.1, .1, '--ok'); area(-.25, -.1, '--ng'); area(.1, .25, '--ng'); g.append(line(12, 164, 468, 164, 'ln')); [-.1, .1].forEach(x => g.append(line(X(x), 14, X(x), 172, 'ln dash'))); [-.2, -.1, 0, .1, .2].forEach(x => g.append(txt(X(x), 190, (10 + x).toFixed(1), 'm s' + (Math.abs(x) === .1 ? ' b' : '')))); if (c) g.append(line(X(c), 14, X(c), 164, 'ln lna'));
      const z = .1 / sg, n = bad >= 10 ? Math.round(bad).toLocaleString('en-US') : bad >= .1 ? bad.toFixed(1) : 0; if (!c) base[sg] = bad; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bad'), n === 0 ? t('lt') : t('ko', { n }), bad > 1e4 ? 'ng' : bad < 100 ? 'ok' : ''), rd(t('k'), z.toFixed(1))), msg(t(c >= .02 && bad > 100 && z >= 2.5 ? 'm3' : bad > 1e4 ? 'm0' : bad > 100 ? 'm1' : 'm2'))); if (!u) return; if (!c && bad < 100) api.done(0); if (Math.abs(c - .05) < 1e-9 && base[sg] !== undefined && bad >= 10 * base[sg]) api.done(1);
    }
    draw();
  });

  add('tailfan', (el, t, api) => {
    let n = 10, hd = 0, r = rng(4), S = []; const view = h('div'), roll = () => { S = Array.from({ length: 200 }, () => [r() < .01, r() < .01]); }; roll(); el.append(slider(t('n'), 1, 200, 1, n, v => t('dai', { n: v }), v => { n = +v; draw(1); }).el, row(t('h'), pick([[0, t('h0')], [1, t('h1')]], hd, v => { hd = +v; draw(1); }).el), h('div', { class: 'row' }, btn(t('go'), () => { roll(); draw(1); }, 'primary')), view);
    function draw(u) {
      const q = 1 - (1 - (hd ? .0001 : .01)) ** n, g = svg(480, 190, { 'aria-label': t('aria') }); let slow = 0; for (let i = 0; i < 200; i++) { const [a, b] = S[i], on = i < n, bad = a && (!hd || b); if (on && bad) slow++; const x = 14 + (i % 25) * 18.2, y = 8 + Math.floor(i / 25) * 22; g.append(s('rect', { x, y, width: 15, height: 18, rx: 3, style: `fill:var(${!on ? '--card' : bad ? '--ng' : a ? '--blue' : '--ok'});stroke:var(--line);opacity:${on ? 1 : .35}` })); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('got'), t(slow ? 'slow' : 'fast'), slow ? 'ng' : 'ok'), rd(t('r'), (q * 100).toFixed(1) + '%', q > .5 ? 'ng' : q < .02 ? 'ok' : '')), msg(t(hd ? 'm2' : n <= 10 ? 'm0' : 'm1'))); if (!u) return; if (!hd && q > .5) api.done(0); if (n >= 100 && q < .02) api.done(1);
    }
    draw();
  });
})();
