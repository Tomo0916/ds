/* 講座：数えるだけで、わかること（鳩の巣原理） */
(() => {
  const { h, s, svg, txt, line, btn, slider, pick, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));

  /* 1. 同じ合計の2組 */
  window.CS.add('pigsum', (el, t, api) => {
    const R = rng(Date.now() % 65521); let n = 10, A = [], res = null; const view = h('div');
    const fresh = () => { const q = new Set(); while (q.size < n) q.add(1 + Math.floor(R() * 100)); A = [...q].sort((a, b) => a - b); res = null; };
    function find() { const M = new Map(); let cnt = 0; for (let m = 1; m < 1 << n; m++) { let q = 0; for (let i = 0; i < n; i++) if (m >> i & 1) q += A[i]; cnt++; if (M.has(q)) { const o = M.get(q), c = m & o; res = [m & ~c, o & ~c, cnt]; return; } M.set(q, m); } res = [0, 0, cnt]; }
    function draw(u) {
      const top = A.reduce((a, b) => a + b, 0), S = m => A.reduce((a, q, i) => a + (m >> i & 1 ? q : 0), 0);
      const row = h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin:12px 0' }, ...A.map((q, i) => { const b = btn(String(q), () => { let k; do k = 1 + Math.floor(R() * 100); while (A.includes(k)); A[i] = k; res = null; draw(1); }, 'sm'); if (res && res[0]) b.style.cssText = res[0] >> i & 1 ? 'outline:3px solid #ff5a00' : res[1] >> i & 1 ? 'outline:3px solid #6f9dff' : 'opacity:.45'; return b; }));
      const combos = 2 ** n - 1;
      view.replaceChildren(row, h('div', { class: 'reads' }, read(t('kumi'), t('tori', { n: combos.toLocaleString('en-US') })), read(t('shurui'), t('tori', { n: top.toLocaleString('en-US') }))), h('p', { class: 'msg' }, !res ? (combos > top ? t('s_must') : t('s_may')) : res[0] ? t('s_found', { a: A.filter((_, i) => res[0] >> i & 1).join('＋'), b: A.filter((_, i) => res[1] >> i & 1).join('＋'), s: S(res[0]) }) : t('s_none')));
      if (u && res) { if (res[0] && n >= 10) api.done(0); if (!res[0] && n >= 7) api.done(1); }
    }
    el.append(slider(t('kosu'), 4, 12, 1, n, v => t('ko', { n: v }), v => { n = v; fresh(); draw(); }).el, h('div', { class: 'row' }, btn(t('sagasu'), () => { find(); draw(1); }, 'main'), btn(t('kaeru'), () => { fresh(); draw(); }), btn(t('ijiwaru'), () => { n = 7; A = [1, 2, 4, 8, 16, 32, 64]; res = null; draw(); })), view); fresh(); draw();
  });

  /* 2. 何でも縮む方法は、作れない */
  window.CS.add('pigzip', (el, t, api) => {
    const IN = ['000', '001', '010', '011', '100', '101', '110', '111'], OUT = ['0', '1', '00', '01', '10', '11']; let M = Array(8).fill(-1), sel = 0, got = false; const view = h('div');
    function draw(u) {
      const use = OUT.map((_, k) => M.filter(q => q === k).length), v = svg(480, 292, { 'aria-label': t('aria'), 'data-fit': 1 }), Y = i => 32 + i * 33, Z = k => 44 + k * 42; v.append(txt(90, 14, t('moto'), 'm s'), txt(390, 14, t('chijimu'), 'm s'));
      M.forEach((k, i) => { if (k >= 0) v.append(line(134, Y(i) + 13, 346, Z(k) + 13, use[k] > 1 ? 'lna' : 'lng')); });
      const cell = (x, y, w, tx, cls, fn, on) => { const g = s('g', { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-label': tx }, s('rect', { x, y, width: w, height: 27, rx: 5, class: cls, style: on ? 'stroke-width:3' : '' }), txt(x + w / 2, y + 18, tx, 'm mono b')); g.addEventListener('click', fn); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); v.append(g); };
      IN.forEach((q, i) => cell(46, Y(i), 88, q, i === sel ? 'bx bxa' : M[i] >= 0 ? 'bx bxb' : 'bx', () => { sel = i; draw(); }, i === sel)); OUT.forEach((q, k) => cell(346, Z(k), 88, q, use[k] > 1 ? 'bx bxa' : use[k] ? 'bx bxg' : 'bx', () => { M[sel] = k; const nx = M.findIndex(z => z < 0); if (nx >= 0) sel = nx; draw(1); }));
      const n = M.filter(q => q >= 0).length, clash = use.some(q => q > 1), full = n === 8;
      view.replaceChildren(v, h('p', { class: 'msg' }, clash ? t('s_clash') : n === 6 ? t('s_six') : t('s0', { n: 8 - n })));
      if (u) { if (n >= 6 && !clash) { got = true; api.done(0); } if (full && clash && got) api.done(1); }
    }
    el.append(view, h('div', { class: 'row' }, btn(t('hajime'), () => { M = Array(8).fill(-1); sel = 0; draw(); }))); draw();
  });

  /* 3. 6人いれば */
  window.CS.add('pigparty', (el, t, api) => {
    let n = 5, E = {}; const view = h('div'); const key = (a, b) => a < b ? a + '-' + b : b + '-' + a;
    const tris = f => { const o = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) { const q = f(a, b); if (q && q === f(a, c) && q === f(b, c)) o.push([a, b, c, q]); } return o; };
    function reset() { E = {}; draw(); }
    function draw(u) {
      const v = svg(480, 300, { 'aria-label': t('aria'), 'data-fit': 1 }), P = [...Array(n)].map((_, i) => [240 + 118 * Math.sin(i / n * 6.28319), 152 - 118 * Math.cos(i / n * 6.28319)]), T = tris((a, b) => E[key(a, b)]), tot = n * (n - 1) / 2, k = Object.keys(E).length;
      T.slice(0, 1).forEach(([a, b, c, q]) => v.append(s('path', { d: `M${P[a]}L${P[b]}L${P[c]}Z`, class: q === 1 ? 'fa' : 'fb', opacity: .3 })));
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const q = E[key(a, b)], g = s('g', { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-label': `${a + 1}-${b + 1}` }, line(...P[a], ...P[b], q === 1 ? 'lna' : q === 2 ? 'lnb' : 'lns dash'), s('path', { d: `M${P[a]}L${P[b]}`, style: 'stroke:transparent;stroke-width:16;fill:none' })); if (q) g.firstChild.style.strokeWidth = 4; const fn = () => { E[key(a, b)] = q === 1 ? 2 : 1; draw(1); }; g.addEventListener('click', fn); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); v.append(g); }
      P.forEach(([x, y], i) => v.append(s('circle', { cx: x, cy: y, r: 15, class: 'fs' }), txt(x, y + 5, i + 1, 'm b')));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('nuri'), k + '/' + tot), read(t('sankaku'), t('ko', { n: T.length }))), h('p', { class: 'msg' }, k < tot ? (T.length ? t('s_made') : t('s0')) : T.length ? (n === 6 ? t('s_six') : t('s_again')) : t('s_five')));
      if (u && k === tot) { if (n === 5 && !T.length) api.done(0); if (n === 6 && T.length) api.done(1); }
    }
    el.append(pick([['5', t('nin', { n: 5 })], ['6', t('nin', { n: 6 })]], '5', v => { n = +v; reset(); }).el, view, h('div', { class: 'row' }, btn(t('makase'), () => { for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (!E[key(a, b)]) { const f = q => { const old = E[key(a, b)]; E[key(a, b)] = q; const c = tris((x, y) => E[key(x, y)]).length; E[key(a, b)] = old; return c; }; E[key(a, b)] = f(1) <= f(2) ? 1 : 2; } draw(1); }), btn(t('hajime'), reset))); reset();
  });
})();
