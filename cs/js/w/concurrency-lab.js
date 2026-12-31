/* 「同時に動くプログラム」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('philos', (el, t, api) => {
    const N = 5, R = rng(11); let m = 0, P, ck, tm = 0, tick = 0; const view = h('div'); const reset = () => { P = [...Array(N)].map(() => ({ s: 0, w: Math.floor(R() * 6), e: 0 })); ck = Array(N).fill(-1); tick = 0; }, stop = () => { clearInterval(tm); tm = 0; }; reset();
    el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = +v; stop(); reset(); draw(); }).el), view);
    /* s: 0 考え中 1 一本目を待つ 2 二本目を待つ 3 食べている */
    const first = i => m === 1 ? Math.min(i, (i + 1) % N) : i, sec = i => m === 1 ? Math.max(i, (i + 1) % N) : (i + 1) % N, dead = () => P.every((p, i) => p.s === 2 && ck[sec(i)] !== -1);
    const step = () => { tick++; const A = [...Array(N).keys()]; /* 全員が、いっせいに一本目へ手をのばす */ for (const i of A) { const p = P[i]; if (p.s === 3) { if (--p.w <= 0) { ck[first(i)] = ck[sec(i)] = -1; p.e++; p.s = 0; p.w = Math.floor(R() * 5); } } } for (const i of A) { const p = P[i]; if (p.s === 2 && p.f <= 0 && ck[sec(i)] === -1) { ck[sec(i)] = i; p.s = 3; p.w = 1 + Math.floor(R() * 3); } p.f--; } for (const i of A) { const p = P[i]; if (p.s === 0) { if (p.w > 0) { p.w--; continue; } p.s = 1; } if (p.s === 1 && R() < .7) { if (m === 2 && P.filter(x => x.s >= 2).length >= N - 1) continue; if (ck[first(i)] === -1) { ck[first(i)] = i; p.s = 2; p.f = 1 + (R() < .35); } } } };
    function draw(u) {
      const g = svg(480, 300, { 'aria-label': t('aria') }), cx = 240, cy = 150; g.append(s('circle', { cx, cy, r: 62, style: 'fill:var(--soft)' })); const pos = (a, r) => [cx + Math.sin(a) * r * 1.25, cy - Math.cos(a) * r], ang = i => i / N * 2 * Math.PI, FI = ['var(--soft)', 'var(--soft)', 'var(--bluesoft)', 'var(--ok)'];
      P.forEach((p, i) => { const [x, y] = pos(ang(i), 112); g.append(s('circle', { cx: x, cy: y, r: 31, style: `fill:${FI[p.s]};stroke:var(--${p.s === 2 ? 'blue' : p.s === 3 ? 'ok' : 'line'});stroke-width:2.5` })); const a = txt(x, y - 2, String.fromCharCode(65 + i), 'm b'), b = txt(x, y + 16, t('k' + p.s), 'm s'); if (p.s === 3) [a, b].forEach(z => z.setAttribute('style', 'fill:#101114;font-weight:700')); g.append(a, b); });
      ck.forEach((o, j) => { let a = ang(j - .5), r = 66; if (o >= 0) { a = ang(o) + (j === o ? -1 : 1) * .3; r = 78; } const [x1, y1] = pos(a, r - 17), [x2, y2] = pos(a, r + 14), z = line(x1, y1, x2, y2, 'ln'); z.setAttribute('style', `stroke:var(--${o >= 0 ? 'acc' : 'ink'});stroke-width:6;stroke-linecap:round`); const [tx, ty] = pos(ang(j - .5), 38); g.append(z, txt(tx, ty + 5, j + 1, 'm s mono')); });
      const D = dead(), tot = P.reduce((a, p) => a + p.e, 0), go = btn(t(tm ? 'stop' : 'run'), () => { if (tm) { stop(); draw(1); return; } tm = setInterval(() => { if (!el.isConnected) return stop(); step(); if (dead()) stop(); draw(1); }, 450); draw(1); }, 'pri'); view.replaceChildren(g, h('div', { class: 'row' }, go, btn(t('one'), () => { stop(); step(); draw(1); }), btn(t('re'), () => { stop(); reset(); draw(); })), h('div', { class: 'read' }, rd(t('tot'), t('kai', { n: tot }), tot ? 'ok' : ''), rd(t('min'), t('kai', { n: Math.min(...P.map(p => p.e)) }))), msg(t(D ? 's1' : !tick ? 's0' : m === 0 ? 's2' : m === 1 ? 's3' : 's4'), D ? 'ng' : tick && m ? 'ok' : '')); if (!u) return; if (D) api.done(0); if (m && Math.min(...P.map(p => p.e)) >= 3) api.done(1);
    }
    draw();
  });
})();
