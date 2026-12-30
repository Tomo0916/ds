(() => {
  const { add, h, s, svg, say, slider } = window.CS;
  add('cellular', (el, t, api) => {
    const R = [0, 92, 60, 40, 27], L = ['one', 'big', 'mid', 'small', 'tiny']; let ready = 0; const o = h('div'), m = say(), C = ['bxa', 'bxb', 'bxg'];
    const sl = slider(t('r'), 0, 4, 1, 0, v => t(L[v]), draw); el.append(sl.el, o, m.el); ready = 1; draw(0);
    function draw(v) {
      if (!ready) return; const W = 560, H = 300, g = svg(W, H, { 'aria-label': t(L[v]) }); let n = 0;
      if (!v) { g.append(s('rect', { x: 4, y: 4, width: W - 8, height: H - 8, rx: 14, class: 'bxa' })); n = 1; }
      else { const r = R[v], w = r * Math.sqrt(3); for (let j = 0; j * r * 1.5 < H + r; j++) for (let i = 0; i * w < W + w; i++) { const x = i * w + (j % 2 ? w / 2 : 0), y = j * r * 1.5; if (x > W || y > H) continue; const k = (((i - (j - (j & 1)) / 2) - j) % 3 + 3) % 3; g.append(s('polygon', { class: C[k], points: [0, 1, 2, 3, 4, 5].map(a => { const q = Math.PI / 180 * (60 * a - 30); return (x + (r - 1) * Math.cos(q)).toFixed(1) + ',' + (y + (r - 1) * Math.sin(q)).toFixed(1); }).join(' ') })); n++; } }
      o.replaceChildren(g); const c = v ? n * 70 : 210; m.set(t(v ? 'm' : 'm1', { c: n, n: c.toLocaleString('en-US') }), c >= 2000 ? 'ok' : ''); if (c >= 2000) api.done(0);
    }
  });
})();
