/* 単元「データを小さくする：圧縮」の体験ツール */
(() => {
  const { add, h, svg, s, txt, box, line, btn } = window.CS;

  add('rle', (el, t, api) => {
    const N = 8, SM = ['00111100', '01000010', '10100101', '10000001', '10100101', '10011001', '01000010', '00111100'];
    let g = SM.map(r => [...r].map(Number)), u = false;
    const grid = h('div', { style: 'display:grid;grid-template-columns:repeat(8,34px);gap:2px;background:var(--rule);padding:2px;width:max-content;border-radius:6px' }), list = h('div', { class: 'mono', style: 'font-size:15px;line-height:36px' }), msg = h('p', { class: 'msg' });
    const set = f => { g = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => f(y, x))); u = true; draw(); };
    el.append(h('div', { style: 'display:flex;gap:18px;flex-wrap:wrap' }, grid, list), h('div', { class: 'row' }, btn(t('smile'), () => set((y, x) => +SM[y][x]), 'sm'), btn(t('stripe'), () => set((y, x) => x % 2), 'sm'), btn(t('clear'), () => set(() => 0), 'sm')), h('p', { class: 'msg' }, t('raw')), msg);
    const runs = r => { const o = []; let c = 0, n = 0; for (const v of r) { if (v === c) n++; else { o.push(n); c = v; n = 1; } } o.push(n); return o; };
    const fg = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const b = h('button', { type: 'button', style: 'width:34px;height:34px;border:0;padding:0;cursor:pointer', 'aria-label': `${y + 1}, ${x + 1}`, onclick: () => { g[y][x] ^= 1; u = true; draw(); } }); fg.push(b); grid.append(b); }
    function draw() {
      fg.forEach((b, i) => { const v = g[i >> 3][i & 7]; b.style.background = v ? '#111214' : '#fff'; b.setAttribute('aria-pressed', String(!!v)); });
      const rs = g.map(runs), n = rs.flat().length, b = n * 4;
      list.replaceChildren(...rs.map(r => h('div', {}, r.join(' '))));
      msg.textContent = t('enc', { n, b }); msg.className = 'msg ' + (b < 64 ? 'ok' : b > 64 ? 'ng' : '');
      if (u) { if (b < 64) api.done(0); if (b > 64) api.done(1); }
    }
    draw();
  });

  add('huff', (el, t, api) => {
    const inp = h('input', { type: 'text', value: 'すもももももももものうち', 'aria-label': t('word') }), out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    let nodes, roots, sel, own = false, auto = false, total = 0, kinds = 0;
    el.append(h('div', { class: 'row', style: 'flex-wrap:nowrap' }, inp, btn(t('go'), () => { own = true; init(); }, '')), out, msg, h('div', { class: 'row' }, btn(t('auto'), () => { auto = true; while (roots.length > 1) { const [a, b] = min2(); join(a, b); } draw(); }, 'sm'), btn(t('again'), init, 'sm')));
    el.querySelector('.row .btn').style.whiteSpace = 'nowrap';
    const min2 = () => roots.slice().sort((a, b) => a.n - b.n || a.id - b.id).slice(0, 2);
    function init() {
      const cs = [...inp.value]; const m = new Map(); cs.forEach(c => m.set(c, (m.get(c) || 0) + 1));
      if (cs.length < 2 || cs.length > 40 || m.size < 2 || m.size > 12) { msg.className = 'msg ng'; msg.textContent = t('long'); return; }
      total = cs.length; kinds = m.size; auto = false; sel = null;
      nodes = [...m].sort((a, b) => a[1] - b[1]).map(([c, n], i) => ({ id: i, c, n })); roots = nodes.slice(); msg.className = 'msg'; msg.textContent = t('pickm'); draw();
    }
    function join(a, b) { const p = { id: nodes.length, n: a.n + b.n, l: a, r: b }; nodes.push(p); const at = Math.min(roots.indexOf(a), roots.indexOf(b)); roots = roots.filter(x => x !== a && x !== b); roots.splice(at, 0, p); sel = null; }
    function tap(x) {
      if (roots.length < 2) return;
      if (sel === x) { sel = null; draw(); return; }
      const two = roots.map(r => r.n).sort((a, b) => a - b).slice(0, 2), ok = sel ? sel.n + x.n === two[0] + two[1] : x.n <= two[1];
      msg.className = 'msg ' + (ok ? '' : 'ng'); msg.textContent = ok ? t('pickm') : t('no');
      if (!ok) return;
      if (!sel) sel = x; else join(sel, x);
      draw();
    }
    function draw() {
      const leaf = []; const depth = n => n.c !== undefined ? 0 : 1 + Math.max(depth(n.l), depth(n.r));
      const place = n => { if (n.c !== undefined) { n.x = leaf.length; leaf.push(n); } else { place(n.l); place(n.r); n.x = (n.l.x + n.r.x) / 2; } };
      roots.forEach(place);
      const D = Math.max(...roots.map(depth)), W = 480, cw = W / leaf.length, X = n => (n.x + .5) * cw, H = 56 + D * 52, Y = n => H - 28 - (n.c !== undefined ? 0 : depth(n) * 52);
      const g = svg(W, H, { 'aria-label': t('pickm') });
      const code = (n, p) => { n.code = p; if (n.l) { code(n.l, p + '0'); code(n.r, p + '1'); } };
      const fin = roots.length === 1; if (fin) code(roots[0], '');
      const dr = n => {
        if (n.l) for (const [k, b] of [[n.l, '0'], [n.r, '1']]) { g.append(line(X(n), Y(n), X(k), Y(k), 'ln')); g.append(s('rect', { x: (X(n) + X(k)) / 2 - 8, y: (Y(n) + Y(k)) / 2 - 9, width: 16, height: 18, class: 'inv' }), txt((X(n) + X(k)) / 2, (Y(n) + Y(k)) / 2 + 5, b, 'm mono b ' + (b === '0' ? 'ac' : 'bl'))); dr(k); }
        const root = roots.includes(n) && !fin, r = Math.min(21, cw / 2 - 1);
        const e = s('g', root ? { 'data-hit': 1, tabindex: 0, role: 'button', style: 'cursor:pointer', 'aria-label': `${n.c || ''} ${n.n}` } : {}, s('circle', { cx: X(n), cy: Y(n), r, class: n === sel ? 'bxk' : root ? 'bxa' : n.c !== undefined ? 'bx' : 'bxs' }), n.c !== undefined ? txt(X(n), Y(n) - 1, n.c === ' ' ? '␣' : n.c, 'm b ' + (n === sel ? 'inv' : '')) : null, txt(X(n), Y(n) + (n.c !== undefined ? 14 : 5), n.n, 'm mono ' + (n.c !== undefined ? 's' : 'b') + (n === sel ? ' inv' : '')));
        if (root) { e.addEventListener('click', () => tap(n)); e.addEventListener('keydown', v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); tap(n); } }); }
        g.append(e);
      };
      roots.forEach(dr);
      const kids = [g];
      if (fin) {
        const ls = leaf.slice().sort((a, b) => a.code.length - b.code.length || b.n - a.n), v = ls.reduce((a, x) => a + x.n * x.code.length, 0), k = Math.max(1, Math.ceil(Math.log2(kinds))), f = k * total;
        kids.push(h('div', { class: 'scroll' }, h('table', { class: 't' }, h('tr', {}, h('th', {}, t('ch')), ...ls.map(x => h('td', { style: 'padding-right:10px' }, x.c === ' ' ? '␣' : x.c))), h('tr', {}, h('th', {}, t('cnt')), ...ls.map(x => h('td', {}, x.n))), h('tr', {}, h('th', {}, t('code')), ...ls.map(x => h('td', { class: 'mono' }, x.code))))),
          h('p', { class: 'msg' }, t('fix', { k, n: total, f })), h('p', { class: 'msg ok' }, t('var', { v, p: Math.round(v / f * 100) })));
        msg.className = 'msg'; msg.textContent = t('fin'); if (!auto) api.done(0); if (own && inp.value !== 'すもももももももものうち') api.done(1);
      }
      out.replaceChildren(...kids);
    }
    init();
  });
})();
