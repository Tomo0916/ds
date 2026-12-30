/* 単元「使いやすさを測る」 */
(() => {
  const { add, h, s, svg, txt, line, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), now = () => (window.performance ? performance.now() : Date.now());

  add('fittstest', (el, t, api) => {
    const W = 480, H = 300, PL = [[90, 150, 34], [390, 150, 34], [330, 200, 12], [90, 90, 12], [130, 120, 30], [400, 240, 20], [340, 210, 26], [70, 60, 10], [120, 90, 38], [400, 70, 14], [350, 90, 9], [60, 240, 22], [420, 40, 9]], id = i => Math.log2(Math.hypot(PL[i][0] - PL[i - 1][0], PL[i][1] - PL[i - 1][1]) / (PL[i][2] * 2) + 1);
    let k = 0, last = 0, D = [], miss = 0, ex = false; const view = h('div'); el.append(view);
    const hit = e => { e.stopPropagation(); const n = now(); if (k) D.push([id(k), Math.max(30, n - last)]); last = n; k++; if (k === PL.length) api.done(0); draw(); };
    const fit = () => { const n = D.length, mx = D.reduce((a, d) => a + d[0], 0) / n, my = D.reduce((a, d) => a + d[1], 0) / n, b = D.reduce((a, d) => a + (d[0] - mx) * (d[1] - my), 0) / D.reduce((a, d) => a + (d[0] - mx) ** 2, 0); return [my - b * mx, b, mx, my]; };
    function draw() {
      const end = k >= PL.length || ex, g = svg(W, H, { 'aria-label': t('aria') });
      if (!end) { const [x, y, r] = PL[k]; g.append(s('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 10, style: 'fill:var(--soft);stroke:var(--sub);stroke-width:1' })); const c = s('circle', { cx: x, cy: y, r, role: 'button', tabindex: 0, 'aria-label': t('tg'), style: 'fill:var(--acc);cursor:pointer' }); c.addEventListener('click', hit); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(e); } }); g.append(c); g.addEventListener('click', () => { if (k) { miss++; } }); }
      else { const top = Math.max(600, ...D.map(d => d[1])) * 1.08, X = v => 56 + v / 6 * 410, Y = v => 262 - v / top * 240, st = top > 2500 ? 1000 : top > 1200 ? 500 : 200; for (let v = 0; v < top; v += st) g.append(s('line', { x1: 56, y1: Y(v), x2: 470, y2: Y(v), style: 'stroke:var(--line);stroke-width:1' }), txt(50, Y(v) + 5, String(v), 'e s mono')); for (let v = 0; v <= 6; v++) g.append(txt(X(v), 280, String(v), 'm s mono')); const [a, b] = fit(), y0 = a + b * .5, y1 = a + b * 6; g.append(txt(470, 297, t('x'), 'e s'), txt(60, 16, t('y'), 's'), line(X(.5), Math.max(10, Math.min(262, Y(y0))), X(6), Math.max(10, Math.min(262, Y(y1))), 'ln lna')); D.forEach(d => g.append(s('circle', { cx: X(d[0]), cy: Y(d[1]), r: 6, class: 'fb' }))); }
      const f = end ? fit() : null; view.replaceChildren(g, h('div', { class: 'row' }, btn(t('go'), () => { k = 0; D = []; miss = 0; ex = false; draw(); }, 'sm'), btn(t('ex'), () => { const R = rng(6); D = PL.slice(1).map((_, i) => [id(i + 1), 170 + 165 * id(i + 1) + (R() - .5) * 130]); miss = 0; ex = true; api.done(0); draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('miss'), t('ti', { n: miss })), ...(end ? [rd(t('sp'), t('bit', { n: (f[2] / f[3] * 1000).toFixed(1) }))] : [])), msg(ex ? t('s3') : end ? t('s2') : !k ? t('s0') : t('s1', { n: PL.length - k })));
    }
    draw();
  });

  add('delayfeel', (el, t, api) => {
    let d = 1, f = 0, run = 0, tm = null; const S = new Set(), out = h('div', { style: 'min-height:5.2em;border:2px solid var(--line);border-radius:12px;padding:14px;margin:10px 0', 'aria-live': 'polite' }, t('idle')), note = msg('');
    const stop = () => { clearInterval(tm); tm = null; }, go = () => { stop(); const T = d * 1000, a = now(), my = ++run; if (f) bar(0); tm = setInterval(() => { const p = (now() - a) / T; if (my !== run) return; if (!el.isConnected) return stop(); if (p >= 1) { stop(); out.replaceChildren(h('b', { class: 'ok' }, '✓ ' + t('done', { n: d }))); S.add(d + ',' + f); if ([0, 1].some(x => S.has('0.1,' + x)) && [0, 1].some(x => S.has('1,' + x))) api.done(0); if (S.has('4,0') && S.has('4,1')) api.done(1); } else if (f) bar(p); }, 40); };
    const bar = p => out.replaceChildren(h('div', {}, t('wait', { n: Math.round(p * 100) })), h('div', { style: 'height:12px;border-radius:6px;background:var(--soft);margin-top:8px;overflow:hidden' }, h('div', { style: `height:100%;width:${p * 100}%;background:var(--acc)` })));
    const say = () => { note.textContent = t(d === .1 ? 'm0' : d === 1 ? 'm1' : 'm2'); }, rst = () => { run++; stop(); out.replaceChildren(t('idle')); say(); };
    el.append(row(t('d'), pick([.1, 1, 4].map(v => [v, t('sec', { n: v })]), 1, v => { d = +v; rst(); }).el), row(t('f'), pick([[0, t('f0')], [1, t('f1')]], 0, v => { f = +v; rst(); }).el), h('div', { class: 'row' }, btn(t('go'), go, 'pri')), out, note); say();
  });

  add('contrastlab', (el, t, api) => {
    let c = 0, b = 0, g = 170; const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, L = x => .2126 * lin(x[0]) + .7152 * lin(x[1]) + .0722 * lin(x[2]), BG = [[255, 255, 255], [0, 0, 0], [255, 243, 200]], view = h('div'), css = x => `rgb(${x.join(',')})`;
    const sl = slider(t('g'), 0, 255, 1, g, v => v, v => { g = +v; draw(1); }); el.append(row(t('t'), pick([0, 1, 2, 3, 4].map(i => [i, t('c' + i)]), 0, v => { c = +v; draw(1); }).el), row(t('b'), pick([0, 1, 2].map(i => [i, t('b' + i)]), 0, v => { b = +v; draw(1); }).el), sl.el, view);
    function draw(u) {
      const fg = [[g, g, g], [255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0]][c], [x, y] = [L(fg), L(BG[b])], r = (Math.max(x, y) + .05) / (Math.min(x, y) + .05); sl.el.style.visibility = c ? 'hidden' : 'visible';
      view.replaceChildren(h('div', { style: `background:${css(BG[b])};color:${css(fg)};border-radius:12px;padding:18px 16px;margin:8px 0;border:2px solid var(--line)` }, h('div', { style: 'font-size:24px;font-weight:700' }, t('sm')), h('div', { style: 'font-size:15px' }, t('sm'))), h('div', { class: 'read' }, rd(t('r'), r.toFixed(2), r >= 4.5 ? 'ok' : r < 3 ? 'ng' : '')), msg(t(r >= 4.5 ? 'ok' : r >= 3 ? 'mid' : 'ng')));
      if (!u) return; if (!c && !b && r >= 4.5 && g >= 112 && g <= 118) api.done(0); if (c === 4 && r >= 4.5) api.done(1);
    }
    draw();
  });
})();
