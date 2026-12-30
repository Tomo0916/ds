/* 技術の紹介「GPU」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, btn, pick, slider } = window.CS;
  add('chips', (el, t) => {
    const g = svg(480, 292, { 'aria-label': `${t('cpu')} / ${t('gpu')}` });
    const chip = (x, name) => g.append(txt(x + 116, 16, name, 'm b l'), box(x, 26, 232, 180, 'bx', 10));
    chip(0, t('cpu')); chip(246, t('gpu'));
    g.append(box(8, 38, 84, 92, 'bxb', 6), txt(50, 89, t('ctl'), 'm b'));
    for (let i = 0; i < 4; i++) { const x = 98 + (i % 2) * 64, y = 38 + (i >> 1) * 48; g.append(box(x, y, 60, 44, 'bxa', 6), txt(x + 30, y + 27, t('alu'), 'm b')); }
    g.append(box(8, 138, 214, 58, 'bxs', 6), txt(115, 172, t('cache'), 'm b'));
    for (let r = 0; r < 6; r++) { const y = 36 + r * 27.5; g.append(box(253, y, 11, 11, 'bxb', 2), box(253, y + 13, 11, 11, 'bxs', 2)); for (let c = 0; c < 15; c++) g.append(box(268 + c * 13.7, y, 11.5, 24, 'bxa', 3)); }
    [['bxb', 'legend1'], ['bxa', 'legend2'], ['bxs', 'legend3']].forEach(([c, k], i) => g.append(box(4, 220 + i * 24, 16, 16, c, 3), txt(28, 233 + i * 24, t(k), 's')));
    el.append(g);
  });
  add('paint', (el, t, api) => {
    const W = 24, H = 16, N = W * H; let mode = 'free', T = 0, tm = null; const seen = {};
    const col = i => { const x = i % W, y = (i / W) | 0, d = Math.hypot(x - 17, (y - 5) * 1.05); if (d < 3) return '#ffd23f'; if (y > 11 - 2.4 * Math.sin(x / 4.2)) return y > 13 - 1.6 * Math.sin(x / 3 + 2) ? '#1f5c4a' : '#2f8f6b'; return `hsl(${215 - y * 3},${70 - y * 2}%,${42 + y * 4}%)`; };
    const make = () => { const cs = Array.from({ length: N }, (_, i) => s('rect', { x: (i % W) * 14, y: ((i / W) | 0) * 14, width: 13.4, height: 13.4, class: 'fx' })); return { cs, el: svg(W * 14, H * 14, { style: 'border-radius:8px' }, ...cs), n: 0, msg: h('p', { class: 'msg mono' }) }; };
    const A = make(), B = make(), tl = h('b', { class: 'mono', style: 'font-size:22px' });
    A.el.setAttribute('aria-label', t('cpu')); B.el.setAttribute('aria-label', t('gpu'));
    const end = () => mode === 'free' ? [48, 16] : [N, N * 4], doneAt = (k, x) => mode === 'free' ? (k ? Math.floor(x / 4) * 96 : x * 8) : (k ? Math.floor(x / 4) : x);
    const go = btn(t('play'), () => { if (tm) return stop(); if (T >= Math.max(...end())) T = 0; if (!window.CS.anim()) { T = Math.max(...end()); return draw(); } const st = mode === 'free' ? 1 : 16; tm = setInterval(() => { if (!el.isConnected) return stop(); T = Math.min(T + st, Math.max(...end())); draw(); if (T >= Math.max(...end())) stop(); }, mode === 'free' ? 110 : 60); }, 'primary');
    const stop = () => { clearInterval(tm); tm = null; };
    el.append(pick([['free', t('free')], ['chain', t('chain')]], mode, v => { mode = v; T = 0; stop(); draw(); }).el, h('div', { class: 'row' }, go, btn(t('reset'), () => { stop(); T = 0; draw(); }, 'sm'), h('span', { class: 'lbl' }, t('time')), tl),
      h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px' }, h('div', {}, h('p', { class: 'lbl' }, t('cpu')), A.el, A.msg), h('div', {}, h('p', { class: 'lbl' }, t('gpu')), B.el, B.msg)));
    function draw() {
      tl.textContent = T;
      [A, B].forEach((P, k) => { const n = Math.min(N, doneAt(k, T)); P.cs.forEach((c, i) => { const on = i < n; if (on !== c.on) { c.on = on; c.setAttribute('style', on ? `fill:${col(i)}` : ''); } }); P.msg.textContent = n >= N ? t('fin', { n: end()[k] }) : t('now', { a: n }); });
      if (T >= Math.max(...end())) { seen[mode] = 1; api.done(mode === 'free' ? 0 : 1); }
    }
    draw();
  });
  add('warp', (el, t, api) => {
    const x = [1, 0, 1, 1, 0, 1, 0, 0], view = h('div'); let one = false;
    const code = [['if x == 1:', ''], ['    A1; A2; A3', 'a'], ['else:', ''], ['    B1; B2; B3', 'b'], ['C1; C2', 'c']];
    el.append(h('pre', { class: 'mono', style: 'margin:0 0 10px;padding:10px 14px;background:var(--soft);border-radius:10px;font-size:14px;line-height:1.7;overflow:auto' }, code.map(([a, k]) => a.padEnd(18) + (k ? '# ' + t(k) : '')).join('\n')), h('div', { class: 'row' }, btn(t('same'), () => { x.fill(1); draw(true); }, 'sm'), btn(t('flip'), () => { x.forEach((_, i) => { x[i] = i % 2; }); draw(true); }, 'sm')), view);
    function draw(u) {
      const n1 = x.reduce((a, b) => a + b, 0), st = [...(n1 ? ['A1', 'A2', 'A3'] : []), ...(n1 < 8 ? ['B1', 'B2', 'B3'] : []), 'C1', 'C2'];
      const g = svg(480, 58 + st.length * 32, { 'aria-label': t('res', { s: st.length, p: '' }) }); let busy = 0;
      x.forEach((v, i) => { const X = 28 + i * 56.5, e = s('g', { 'data-hit': 1, role: 'button', tabindex: 0, 'aria-label': `x = ${v}`, style: 'cursor:pointer' }, box(X, 2, 53, 36, v ? 'bxk' : 'bx', 8), txt(X + 26.5, 25, 'x = ' + v, 'm b mono ' + (v ? 'inv' : ''))); const f = () => { x[i] ^= 1; draw(true); }; e.addEventListener('click', f); e.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); f(); } }); g.append(e); });
      st.forEach((o, r) => { const y = 50 + r * 32; g.append(txt(20, y + 19, r + 1, 'e s mono')); x.forEach((v, i) => { const on = o[0] === 'C' || (o[0] === 'A') === !!v, X = 28 + i * 56.5; if (on) busy++; g.append(box(X, y, 53, 27, on ? (o[0] === 'A' ? 'bxa' : o[0] === 'B' ? 'bxb' : 'bxg') : 'bxs', 5), txt(X + 26.5, y + 18, on ? o : t('idle'), 'm ' + (on ? 'b mono' : 's'))); }); });
      view.replaceChildren(g, h('p', { class: 'msg', 'aria-live': 'polite' }, t('res', { s: st.length, p: Math.round(busy / st.length / 8 * 100) })));
      if (!u) return; if (n1 === 0 || n1 === 8) api.done(0); if (n1 === 1 || n1 === 7) api.done(1);
    }
    draw();
  });
  add('matmul', (el, t) => {
    const A = [[1, 4, 2], [2, 0, 3]], B = [[1, 5], [4, 0], [2, 1]], C = A.map(r => [0, 1].map(j => r.reduce((a, v, k) => a + v * B[k][j], 0))), g = svg(480, 176, { 'aria-label': t('eq') }), Z = 42;
    const M = (x, y, m, hi) => m.forEach((r, i) => r.forEach((v, j) => g.append(box(x + j * Z, y + i * Z, Z - 4, Z - 4, hi(i, j) || 'bx', 6), txt(x + j * Z + 19, y + i * Z + 25, v, 'm b mono'))));
    M(24, 40, A, i => i === 1 && 'bxa'); M(212, 18, B, (i, j) => j === 0 && 'bxb'); M(362, 40, C, (i, j) => i === 1 && j === 0 && 'bxg');
    g.append(txt(180, 86, '×', 'm b l'), txt(328, 86, '=', 'm b l'), txt(240, 168, t('eq'), 'm mono b')); el.append(g);
  });
  add('amdahl', (el, t, api) => {
    let p = 80, e = 3; const view = h('div'), f = (q, n) => 1 / ((1 - q / 100) + q / 100 / n);
    el.append(slider(t('p'), 0, 99.9, .1, p, v => v.toFixed(1) + '%', v => { p = v; draw(true); }).el, slider(t('n'), 0, 14, 1, e, v => (2 ** v).toLocaleString('en'), v => { e = v; draw(true); }).el, view);
    function draw(u) {
      const n = 2 ** e, S = f(p, n), m = p >= 100 ? Infinity : 100 / (100 - p), top = Math.max(4, m * 1.15), X = k => 48 + k * 29.5, Y = v => 230 - v / top * 205, g = svg(480, 280, { 'aria-label': t('y') });
      const step = [1, 2, 5, 10, 20, 50, 100, 200, 500].find(q => top / q <= 6); for (let v = 0; v <= top; v += step) g.append(line(48, Y(v), 474, Y(v), 'lns'), txt(42, Y(v) + 4, v, 'e s'));
      for (let k = 0; k <= 14; k += 2) g.append(txt(X(k), 250, (2 ** k).toLocaleString('en'), 'm s'));
      g.append(line(48, Y(m), 474, Y(m), 'lnr dash'), path(Array.from({ length: 57 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 4).toFixed(1)} ${Y(f(p, 2 ** (i / 4))).toFixed(1)}`).join(''), 'lna'), s('circle', { cx: X(e), cy: Y(S), r: 6, class: 'fk' }), txt(0, 14, t('y'), 's'), txt(474, 272, t('n'), 'e s'));
      view.replaceChildren(g, h('p', { class: 'msg' }, t('res', { n: n.toLocaleString('en'), s: S < 10 ? S.toFixed(2) : S.toFixed(1), m: m < 10 ? m.toFixed(2) : m.toFixed(0) })));
      if (!u) return; if (Math.abs(p - 90) < .05 && e === 14) api.done(0); if (e === 10 && S > 100) api.done(1);
    }
    draw();
  });
})();
