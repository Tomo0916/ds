/* 単元「グラフと探索」の体験：順番を決める、全体の時間を決める道 */
(() => {
  const { add, h, s, svg, txt, line, btn } = window.CS;
  /* カレー作り。[名前の鍵, 分, x, y, 先に終わらせるもの] */
  const J = [['k0', 5, 62, 40, []], ['k1', 40, 200, 40, [0]], ['k2', 5, 62, 130, []], ['k3', 10, 158, 130, [2]], ['k4', 10, 252, 130, [3]], ['k5', 20, 344, 130, [4]], ['k6', 5, 432, 130, [5]], ['k7', 10, 200, 218, [2]], ['k8', 3, 432, 40, [1, 6]]];
  const W = 78, H = 44, press = (q, f) => { q.addEventListener('click', f); q.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); }, msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v));
  const arrow = (g, a, b, c, w) => { const [, , x, y] = J[a], [, , u, v] = J[b], dx = u - x, dy = v - y, k = Math.min(Math.abs((W / 2 + 1) / (dx || 1e-9)), Math.abs((H / 2 + 1) / (dy || 1e-9))), x1 = x + dx * k, y1 = y + dy * k, x2 = u - dx * k, y2 = v - dy * k, an = Math.atan2(dy, dx) * 180 / Math.PI, l = line(x1, y1, x2, y2, 'ln'); l.style.stroke = c; l.style.strokeWidth = w || 2; g.append(l, s('path', { d: 'M0 0l-10 -5v10z', transform: `translate(${x2} ${y2}) rotate(${an})`, style: `fill:${c}` })); };
  const card = (g, i, t, st, sub) => { const [k, , x, y] = J[i], q = s('g', { role: 'button', tabindex: 0, 'aria-label': `${t(k)} ${sub}`, style: 'cursor:pointer' }, s('rect', { x: x - W / 2, y: y - H / 2, width: W, height: H, rx: 8, style: st }), txt(x, y - 2, t(k), 'm s b'), txt(x, y + 15, sub, 'm s')); g.append(q); return q; };

  add('toposort', (el, t, api) => {
    let D = [], cyc = false, bad = -1, stuck = false; const view = h('div'), re = () => { D = []; bad = -1; draw(); }; el.append(view); const pre = i => cyc && i === 3 ? [2, 5] : J[i][4];
    function draw(u, foc) {
      const g = svg(480, 256, { 'aria-label': t('aria') }); let F; const ready = i => !D.includes(i) && pre(i).every(p => D.includes(p)); J.forEach((_, i) => J[i][4].forEach(p => arrow(g, p, i, D.includes(p) ? 'var(--ok)' : 'var(--sub)'))); if (cyc) { const p = s('path', { d: 'M344 154C330 196 190 196 160 156', style: 'fill:none;stroke:var(--ng);stroke-width:3;stroke-dasharray:6 4' }); g.append(p, s('path', { d: 'M0 0l-10 -5v10z', transform: 'translate(159 154) rotate(-112)', style: 'fill:var(--ng)' })); }
      J.forEach((_, i) => { const k = D.indexOf(i), r = ready(i), q = card(g, i, t, k >= 0 ? 'fill:var(--okbg);stroke:var(--ok);stroke-width:2' : r ? 'fill:var(--accsoft);stroke:var(--acc);stroke-width:2.5' : `fill:var(--card);stroke:var(--${bad === i ? 'ng' : 'line'});stroke-width:2`, k >= 0 ? t('ban', { n: k + 1 }) : r ? t('ok') : t('wait', { n: pre(i).filter(p => !D.includes(p)).length })); press(q, () => { if (k >= 0) return; if (r) { D.push(i); bad = -1; } else bad = i; draw(1, i); }); if (i === foc) F = q; });
      const end = D.length === J.length, any = J.some((_, i) => ready(i)); stuck = !end && !any; const b = btn(t('cyc'), () => { cyc = !cyc; re(); }, 'sm' + (cyc ? ' on' : '')); view.replaceChildren(g, h('div', { class: 'row' }, btn(t('re'), re, 'sm'), b), msg(end ? t('s3') : stuck ? t('s4') : bad >= 0 ? t('s1', { a: t(J[bad][0]), b: pre(bad).filter(p => !D.includes(p)).map(p => t(J[p][0])).join('・') }) : t('s0'), end ? 'ok' : stuck ? 'ng' : '')); if (F && F.focus) F.focus(); if (!u) return; if (end) api.done(0); if (stuck && cyc) api.done(1);
    }
    draw();
  });

  add('critpath', (el, t, api) => {
    const h2 = new Set(), view = h('div'); el.append(view); const time = S => { const d = J.map((q, i) => S.has(i) ? q[1] / 2 : q[1]), f = [], from = [], O = [0, 1, 2, 3, 4, 5, 6, 7, 8]; O.forEach(i => { let b = 0, w = -1; J[i][4].forEach(p => { if (f[p] > b) { b = f[p]; w = p; } }); f[i] = b + d[i]; from[i] = w; }); let e = f.indexOf(Math.max(...f)); const P = [], T = f[e]; while (e >= 0) { P.unshift(e); e = from[e]; } return { d, T, P, sum: d.reduce((a, b) => a + b, 0) }; }, T0 = time(new Set()).T;
    let last = null; function draw(u, foc) {
      const { d, T, P, sum } = time(h2), g = svg(480, 256, { 'aria-label': t('aria') }); let F; J.forEach((q, i) => q[4].forEach(p => { const on = P.includes(p) && P.includes(i) && P.indexOf(i) === P.indexOf(p) + 1; arrow(g, p, i, on ? 'var(--acc)' : 'var(--sub)', on ? 4 : 2); })); J.forEach((q, i) => { const on = P.includes(i), e = card(g, i, t, `fill:var(--${on ? 'accsoft' : 'card'});stroke:var(--${on ? 'acc' : 'line'});stroke-width:${on ? 3 : 2}`, t('min', { n: d[i] }) + (h2.has(i) ? ' ½' : '')); press(e, () => { const o = time(h2).T; const del = h2.has(i); if (del) h2.delete(i); else { if (h2.size === 2) { last = 's3'; return draw(1, i); } h2.add(i); } const n = time(h2).T; last = del ? 's0' : n < o ? 's1' : n === o ? 's2' : 's0'; draw(1, i); }); if (i === foc) F = e; });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('one'), t('min', { n: sum })), rd(t('all'), t('min', { n: T }), T < T0 ? 'ok' : '')), h('div', { class: 'row' }, btn(t('re'), () => { h2.clear(); last = null; draw(); }, 'sm')), msg(t(last || 's0'))); if (F && F.focus) F.focus(); if (!u) return; if (last === 's2' && h2.size) api.done(0); if (T0 - T >= 10) api.done(1);
    }
    draw();
  });
})();
