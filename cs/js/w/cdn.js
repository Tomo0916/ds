/* 技術の紹介「CDN」 */
(() => {
  const { add, h, s, svg, txt, box, line, btn, slider, pick } = window.CS;
  add('cdnmap', (el, t, api) => {
    const D = { o1: 396, o2: 5314, o3: 9559, o4: 10850, o5: 18535 }, NEAR = 5, MAX = 8; let o = 'o4', on = false, V = []; const rtt = () => Math.round(2 * D[o] / 200), view = h('div'), inf = h('p', { class: 'msg' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' });
    function clear() { V = []; msg.textContent = t('start'); draw(); }
    function see() {
      const far = rtt(), hit = on && V.length > 0; if (V.length >= MAX) V.shift(); V.push(on ? hit ? [3 * NEAR, 0] : [3 * NEAR, far] : [0, 3 * far]);
      msg.textContent = t(on ? hit ? 'hit' : 'miss' : 'direct'); if (!on && far >= 50) api.done(0); if (on && hit && far >= 50) api.done(1); draw();
    }
    function draw() {
      const g = svg(480, 44 + MAX * 30, { 'aria-label': t('aria') }), k = 330 / 560, X = 62; g.append(box(X, 6, 16, 14, 'bxb', 2), txt(X + 22, 18, t('near'), 's'), box(X + 200, 6, 16, 14, 'bxa', 2), txt(X + 222, 18, t('far'), 's'));
      V.forEach(([a, b], i) => { const y = 38 + i * 30; g.append(txt(X - 10, y + 17, t('who', { n: i + 1 }), 'e s')); if (a) g.append(box(X, y, a * k, 22, 'bxb', 0)); if (b) g.append(box(X + a * k, y, b * k, 22, 'bxa', 0)); g.append(txt(X + (a + b) * k + 8, y + 17, `${a + b} ms`, 'b mono')); });
      g.append(line(X, 32, X, 40 + MAX * 30, 'lns')); view.replaceChildren(g); inf.textContent = t('km', { d: D[o].toLocaleString('en'), r: rtt() });
    }
    el.append(pick(Object.keys(D).map(x => [x, t(x)]), o, v => { o = v; clear(); }).el, inf, pick([[false, t('off')], [true, t('on')]], on, v => { on = v; clear(); }).el, h('div', { class: 'row' }, btn(t('see'), see, 'primary'), btn(t('clear'), clear, 'sm')), view, msg); clear();
  });
  add('ring', (el, t, api) => {
    const N = 600, L = 'ABCDEFGH', HUE = [212, 18, 145, 285, 48, 340, 178, 95], col = i => `fill:hsl(${HUE[i]} 62% ${i === 4 ? 44 : 48}%)`; let mode = 'mod', S = 4, P = 1, old = null; const view = h('div'), info = h('p', { class: 'read' });
    const hash = x => { let a = 2166136261; for (const c of x) a = Math.imul(a ^ c.charCodeAt(0), 16777619); a ^= a >>> 16; a = Math.imul(a, 0x85ebca6b); a ^= a >>> 13; a = Math.imul(a, 0xc2b2ae35); return (a ^ a >>> 16) >>> 0; };
    const F = Array.from({ length: N }, (_, i) => hash(`/photo/${i}.jpg`)), M = 2 ** 32;
    const pts = () => { const R = []; for (let i = 0; i < S; i++) for (let j = 0; j < P; j++) R.push([hash(`server-${L[i]}-${j}`), i]); return R.sort((a, b) => a[0] - b[0]); };
    const own = () => { if (mode === 'mod') return F.map(f => f % S); const R = pts(); return F.map(f => (R.find(r => r[0] >= f) || R[0])[1]); };
    function chg(d) { if (S + d < 2 || S + d > 8) return; const a = own(); S += d; old = a; draw(); const m = own().filter((x, i) => x !== a[i]).length; if (d > 0) { if (mode === 'mod' && m > N / 2) api.done(0); if (mode === 'ring' && m < N / 2) api.done(1); } }
    function draw(u) {
      const O = own(), ch = O.map((x, i) => !!old && old[i] !== x), m = ch.filter(Boolean).length, C = Array.from({ length: S }, (_, i) => O.filter(x => x === i).length), g = svg(480, 330 + S * 32, { 'aria-label': t('aria', { s: S, m }) }), cx = 240, cy = 164;
      const bars = (f, w, r0, r1, st) => { const a = f / M * 2 * Math.PI - Math.PI / 2, c = Math.cos(a), z = Math.sin(a); g.append(s('line', { x1: cx + c * r0, y1: cy + z * r0, x2: cx + c * r1, y2: cy + z * r1, style: st + ';stroke-width:' + w })); };
      if (mode === 'ring') { const at = (v, r) => { const a = v / M * 2 * Math.PI - Math.PI / 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }; g.append(s('circle', { cx, cy, r: 130, style: 'fill:none;stroke:var(--rule);stroke-width:3' })); F.forEach((f, i) => { bars(f, 1.6, 98, 122, col(O[i]).replace('fill', 'stroke')); if (ch[i]) bars(f, 1.6, 84, 94, 'stroke:var(--ink)'); }); pts().forEach(([v, i]) => { const [x, y] = at(v, 134), r = P === 1 ? 16 : P < 6 ? 11 : 6; g.append(s('circle', { cx: x, cy: y, r, style: col(i) })); if (P < 6) g.append(txt(x, y + 5, L[i], 'm b mono', { style: 'fill:#fff;font-size:' + (P === 1 ? 15 : 12) + 'px' })); }); } else F.forEach((f, i) => { const x = 78 + i % 25 * 13, y = 10 + Math.floor(i / 25) * 13; g.append(s('rect', { x, y, width: 11, height: 11, rx: 2, style: col(O[i]) + (old && !ch[i] ? ';opacity:.3' : '') })); });
      C.forEach((c, i) => { const y = 330 + i * 32; g.append(s('circle', { cx: 18, cy: y + 13, r: 13, style: col(i) }), txt(18, y + 18, L[i], 'm b mono', { style: 'fill:#fff' }), s('rect', { x: 40, y, width: c * .55, height: 26, style: col(i), opacity: .55 }), txt(48 + c * .55, y + 19, t('unit', { n: c }), 's b')); });
      const mx = Math.max(...C), mn = Math.min(...C); info.replaceChildren(...[['moved', old ? m : '—'], ['most', mx], ['least', mn]].map(([a, b]) => h('span', {}, t(a), h('b', {}, String(b))))); note.textContent = t(mode === 'ring' ? old ? 'markr' : 'total' : old ? 'markm' : 'mgrid'); view.replaceChildren(g); sl.el.style.display = mode === 'ring' ? '' : 'none'; if (u === 1 && P > 1 && mx - mn <= 60) api.done(2);
    }
    const note = h('p', { class: 'msg' });
    const sl = slider(t('pts'), 1, 100, 1, P, v => String(v), v => { P = v; old = null; draw(1); });
    el.append(pick([['mod', t('mod')], ['ring', t('ring')]], mode, v => { mode = v; old = null; draw(); }).el, h('div', { class: 'row' }, btn(t('add'), () => chg(1), 'primary'), btn(t('del'), () => chg(-1))), sl.el, view, note, info); draw();
  });
})();
