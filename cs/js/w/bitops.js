/* 講座：ビットで、まとめて計算する */
(() => {
  const { h, s, svg, txt, line, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));
  const bin = (v, n) => [...Array(n)].map((_, i) => (v >>> (n - 1 - i)) & 1).join('');

  /* 1. 印をつける、外す、調べる、裏返す */
  window.CS.add('bpflag', (el, t, api) => {
    const NM = t('names').split('/'); let v = 0b1010, m = 0b0110, op = 'or', u = false; const view = h('div'), used = new Set();
    const F = { or: (a, b) => a | b, and: (a, b) => a & b, andn: (a, b) => a & ~b & 15, xor: (a, b) => a ^ b };
    const row = (lab, x, on, res) => h('tr', {}, h('td', { style: 'white-space:nowrap' }, lab), ...[3, 2, 1, 0].map(i => h('td', { style: 'text-align:center;padding:4px' }, on ? h('button', { type: 'button', class: 'sw', 'aria-pressed': String(!!(x >> i & 1)), 'aria-label': NM[3 - i], onclick: () => { u = true; on(i); } }, x >> i & 1) : h('b', { style: 'font-family:var(--mono);font-size:1.3em' + (res && ((v >> i & 1) !== (x >> i & 1)) ? ';color:var(--acc)' : '') }, x >> i & 1))));
    function draw() {
      const r = F[op](v, m); view.replaceChildren(h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, ''), ...NM.map(x => h('th', { style: 'text-align:center' }, x)))), h('tbody', {}, row(t('ima'), v, i => { v ^= 1 << i; draw(); }), row(t('mask'), m, i => { m ^= 1 << i; draw(); }), row(t('kekka'), r, null, true))), h('p', { class: 'msg' }, t('s_' + op)));
      if (u) { used.add(op); if (used.size === 4) api.done(0); if (op === 'andn' && m === 0b0100 && (v & 4)) api.done(1); }
    }
    el.append(pick([['or', t('or')], ['and', t('and')], ['andn', t('andn')], ['xor', t('xor')]], op, k => { u = true; op = k; draw(); }).el, view); draw();
  });

  /* 2. 5人の予定を、重ねる */
  window.CS.add('bpmeet', (el, t, api) => {
    const R = rng(Date.now() % 70207), NM = t('names').split('/'), SL = 18; let A, on, len = 2, u = false; const view = h('div');
    /* 9:00 から 18:00 まで、30分ずつ。1 = あいている */
    function fresh() { for (;;) { A = NM.map(() => { let v = (1 << SL) - 1; for (let k = 0; k < 3; k++) { const a = Math.floor(R() * SL), w = 1 + Math.floor(R() * 4); for (let i = a; i < Math.min(SL, a + w); i++) v &= ~(1 << (SL - 1 - i)); } return v; }); const z = A.reduce((a, b) => a & b), r2 = z & (z << 1), r4 = r2 & (r2 << 2); if (r2 && !r4) break; } on = new Set([0]); }
    const hm = i => `${9 + Math.floor(i / 2)}:${i % 2 ? '30' : '00'}`;
    function draw() {
      const g = svg(480, 60 + NM.length * 26 + 62, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 66 + i * 22.6, z = [...on].reduce((a, i) => a & A[i], (1 << SL) - 1); let q = z; for (let k = 1; k < len; k++) q &= z << k; q &= (1 << SL) - 1;
      for (let i = 0; i < SL; i += 4) g.append(txt(X(i), 14, hm(i), 's')); const row = (y, v, lab, cl, dim) => { g.append(txt(60, y + 16, lab, 'e s')); for (let i = 0; i < SL; i++) { const b = v >> (SL - 1 - i) & 1; g.append(s('rect', { x: X(i), y, width: 21, height: 21, rx: 3, class: b ? cl : 'bx', ...(dim ? { opacity: .3 } : {}) }), txt(X(i) + 10.5, y + 15, b, 'm s mono', dim ? { opacity: .4 } : {})); } };
      A.forEach((v, k) => row(22 + k * 26, v, NM[k], 'bxb', !on.has(k))); const y0 = 36 + NM.length * 26; row(y0, z, 'AND', 'bxg'); row(y0 + 30, q, t('hajime'), 'bxa');
      const st = [...Array(SL)].map((_, i) => i).filter(i => q >> (SL - 1 - i) & 1); view.replaceChildren(h('div', { class: 'row' }, ...NM.map((x, k) => { const b = btn(x, () => { u = true; if (on.has(k)) on.delete(k); else on.add(k); draw(); }, 'sm' + (on.has(k) ? ' on' : '')); b.setAttribute('aria-pressed', String(on.has(k))); return b; })), g, h('div', { class: 'reads' }, read(t('kaisu'), t('kai', { n: Math.max(0, on.size - 1) + len - 1 }))), h('p', { class: 'msg' }, on.size < NM.length ? t('s0') : st.length ? t('s_ok', { x: st.slice(0, 4).map(hm).join('、') }) : t('s_no')));
      if (u && on.size === NM.length && st.length && len >= 2) api.done(0); if (u && on.size === NM.length && !st.length) api.done(1);
    }
    fresh(); el.append(slider(t('nagasa'), 1, 6, 1, len, v => t('fun', { n: v * 30 }), v => { u = true; len = v; draw(); }).el, view, h('div', { class: 'row' }, btn(t('again'), () => { fresh(); draw(); }, 'sm'))); draw();
  });

  /* 3. 1の数を、4回の足し算で数える */
  window.CS.add('bpcount', (el, t, api) => {
    let v = 0b1011001011110001, st = 0, u = false; const view = h('div'), W = 16, M = [0x5555, 0x3333, 0x0f0f, 0x00ff];
    function draw() {
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 14 + i * 28.4; let x = v; const rows = [x]; for (let k = 0; k < 4; k++) { x = (x & M[k]) + ((x >>> (1 << k)) & M[k]); rows.push(x); }
      for (let k = 0; k <= st; k++) { const y = 10 + k * 44, w = 1 << k, b = bin(rows[k], W); for (let j = 0; j < W / w; j++) { const val = parseInt(b.slice(j * w, (j + 1) * w), 2); g.append(s('rect', { x: X(j * w) + 1, y, width: w * 28.4 - 4, height: 30, rx: 5, class: k === st ? 'bxa' : 'bx' }), txt(X(j * w) + w * 14.2 - 1, y + 20, k ? val : b[j], 'm b')); if (k < st) { const nx = X(Math.floor(j / 2) * w * 2) + w * 28.4 - 1; g.append(line(X(j * w) + w * 14.2 - 1, y + 30, nx, y + 44, 'ln')); } } }
      const total = rows[4]; view.replaceChildren(g, h('div', { class: 'reads' }, read(t('dan'), t('kai', { n: st })), read(t('kotae'), st === 4 ? t('ko', { n: total }) : '？')), h('p', { class: 'msg' }, t('s' + st)));
      nx.disabled = st === 4; if (u && st === 4) { api.done(0); if (total === 16 || total === 0) api.done(1); }
    }
    const bits = h('div', { style: 'display:grid;grid-template-columns:repeat(16,1fr);gap:2px;margin:8px 0' }), db = () => bits.replaceChildren(...[...bin(v, W)].map((c, i) => h('button', { type: 'button', class: 'sw', style: 'min-width:0;width:100%;padding:0', 'aria-pressed': String(c === '1'), onclick: () => { v ^= 1 << (W - 1 - i); st = 0; db(); draw(); } }, c)));
    const nx = btn(t('tsugi'), () => { u = true; if (st < 4) st++; draw(); }, 'main'); db(); el.append(bits, view, h('div', { class: 'row' }, nx, btn(t('modosu'), () => { st = 0; draw(); }), btn(t('zenbu'), () => { v = v === 0xffff ? 0 : 0xffff; st = 0; db(); draw(); }, 'sm'))); draw();
  });
})();
