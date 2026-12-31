/* 講座「メモリ」に足した体験：ヒープを、借りて、返す */
(() => {
  const { add, h, s, svg, txt, btn } = window.CS;
  add('heapmap', (el, t, api) => {
    const N = 48; let bl, nx, ptr, note; const view = h('div'), COL = ['bxb', 'bxg', 'bxa', 'bxr']; /* bl: {id,a,n} */
    const init = () => { bl = []; nx = 0; ptr = null; note = ['s0', {}]; }; init(); const free = () => { const u = Array(N).fill(0); bl.forEach(b => { for (let i = 0; i < b.n; i++) u[b.a + i] = 1; }); return u; }, name = i => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[i % 24];
    function ask(n) { const u = free(); for (let a = 0; a + n <= N; a++) if (!u.slice(a, a + n).includes(1)) { const b = { id: nx++, a, n }; bl.push(b); bl.sort((x, y) => x.a - y.a); const hit = ptr && !ptr.live && ptr.a >= a && ptr.a < a + n; note = [hit ? 'hit' : 'got', { b: name(b.id), a, n, p: ptr ? name(ptr.id) : '' }]; if (!ptr) ptr = { id: b.id, a, live: true }; if (hit) api.done(1); draw(); return; } const f = u.filter(x => !x).length; note = [f >= n ? 'frag' : 'full', { n, f }]; if (f >= n) api.done(0); draw(); }
    function give(b) { bl = bl.filter(x => x !== b); if (ptr && ptr.live && ptr.id === b.id) { ptr.live = false; note = ['dang', { b: name(b.id) }]; } else note = ['ret', { b: name(b.id) }]; draw(); }
    el.append(h('div', { class: 'row' }, btn(t('n4'), () => ask(4)), btn(t('n8'), () => ask(8)), btn(t('n16'), () => ask(16)), btn(t('re'), () => { init(); draw(); }, 'sm')), view);
    function draw() {
      const g = svg(480, 250, { 'aria-label': t('aria') }), u = free(), C = 12, w = 39, H = 44, xy = i => [6 + i % C * w, 30 + (i / C | 0) * (H + 8)]; for (let i = 0; i < N; i++) if (!u[i]) { const [x, y] = xy(i); g.append(s('rect', { x, y, width: w - 3, height: H, rx: 4, class: 'bx', style: 'stroke-dasharray:3 3' })); }
      bl.forEach(b => { const e = s('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-label': t('tap', { b: name(b.id), n: b.n }) }); for (let i = 0; i < b.n; i++) { const [x, y] = xy(b.a + i); e.append(s('rect', { x, y, width: w - 3, height: H, rx: 4, class: COL[b.id % 3] }), txt(x + 18, y + 28, name(b.id), 'm b')); } e.addEventListener('click', () => give(b)); e.addEventListener('keydown', v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); give(b); } }); g.append(e); });
      if (ptr) { const [x, y] = xy(ptr.a); g.append(s('path', { d: `M${x + 18} ${y - 1} l-7 -9 h14 z`, class: ptr.live ? 'fg' : 'fr' }), s('rect', { x: x - 1, y: y - 1, width: w - 1, height: H + 2, rx: 5, style: `fill:none;stroke-width:3;stroke:var(--${ptr.live ? 'ok' : 'ng'})` })); } g.append(txt(6, 16, t(ptr ? 'ptr' : 'top', { p: ptr ? name(ptr.id) : '', a: ptr ? ptr.a : 0 }), 's'));
      const f = u.filter(x => !x).length; let best = 0, c = 0; u.forEach(x => { c = x ? 0 : c + 1; best = Math.max(best, c); }); view.replaceChildren(g, h('div', { class: 'read' }, h('div', {}, h('span', {}, t('free')), h('b', {}, t('k', { n: f }))), h('div', {}, h('span', {}, t('run')), h('b', { class: best < 16 && f >= 16 ? 'ng' : '' }, t('k', { n: best })))), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, ['hit', 'frag'].includes(note[0]) ? h('b', { class: 'ng' }, t(...note)) : t(...note)));
    }
    draw();
  });
})();
