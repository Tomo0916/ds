/* 単元「まちがいを見つけて直す」の体験ツール */
(() => {
  const { add, h, svg, s, txt, btn, rng } = window.CS;

  add('check13', (el, t, api) => {
    const BASE = [4, 9, 0, 1, 2, 7, 7, 3, 5, 8, 0, 6]; const cd = d => (10 - (d.slice(0, 12).reduce((a, x, i) => a + x * (i % 2 ? 3 : 1), 0) % 10)) % 10;
    const O = [...BASE, cd(BASE)]; let d = O.slice(), moved = false, u = false;
    const row = h('div', { class: 'bitrow', style: 'gap:3px' }), sw = h('div', { class: 'bitrow', style: 'gap:3px' }), out = h('div');
    el.append(row, h('p', { class: 'lbl', style: 'margin:10px 0 4px' }, t('swap')), sw, out, h('div', { class: 'row' }, btn(t('reset'), () => { d = O.slice(); u = false; draw(); }, 'sm')));
    for (let i = 0; i < 12; i++) sw.append(h('button', { type: 'button', class: 'sw', style: 'min-height:32px;min-width:0;font-size:14px;border-width:1px', 'aria-label': `${i + 1}⇄${i + 2}`, onclick: () => { [d[i], d[i + 1]] = [d[i + 1], d[i]]; moved = true; u = true; draw(); } }, '⇄'));
    sw.append(h('span'));
    function draw() {
      row.replaceChildren(...d.map((x, i) => h('button', { type: 'button', class: 'sw', style: 'min-width:0;' + (i === 12 ? 'border-color:var(--acc);' : '') + (x !== O[i] ? 'background:var(--accsoft)' : ''), onclick: () => { d[i] = (d[i] + 1) % 10; moved = false; u = true; draw(); } }, x)));
      const a = [0, 2, 4, 6, 8, 10].reduce((p, i) => p + d[i], 0), b = [1, 3, 5, 7, 9, 11].reduce((p, i) => p + d[i], 0), ok = cd(d) === d[12], diff = d.filter((x, i) => x !== O[i]).length;
      out.replaceChildren(h('p', { class: 'msg' }, t('sum', { a, b, c: a + 3 * b, d: cd(d) })), h('p', { class: 'msg ' + (ok ? diff ? 'ng' : 'ok' : 'ok') }, h('b', {}, t(!ok ? 'ng' : diff ? 'bad' : 'ok'))));
      if (u && !ok && diff === 1) api.done(0); if (u && ok && diff === 2 && moved) api.done(1);
    }
    draw();
  });

  add('parity2', (el, t, api) => {
    const N = 6; let g, f, seed = 3, shown = false; const box = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    el.append(box, h('div', { class: 'row' }, btn(t('check'), check, 'primary'), btn(t('new'), init)), msg);
    function init() { const r = rng(seed++); g = Array.from({ length: N }, () => Array.from({ length: N }, () => r() < .5 ? 1 : 0)); for (let i = 0; i < N - 1; i++) g[i][N - 1] = g[i].slice(0, N - 1).reduce((a, b) => a ^ b, 0); for (let j = 0; j < N; j++) g[N - 1][j] = g.slice(0, N - 1).reduce((a, x) => a ^ x[j], 0); f = new Set(); shown = false; msg.textContent = ''; draw(); }
    const odd = () => [g.map((r, i) => r.reduce((a, b) => a ^ b, 0) ? i : -1).filter(i => i >= 0), g[0].map((_, j) => g.reduce((a, r) => a ^ r[j], 0) ? j : -1).filter(j => j >= 0)];
    function draw() {
      const [R, C] = shown ? odd() : [[], []], hit = R.length === 1 && C.length === 1;
      const G = h('div', { style: `display:grid;grid-template-columns:repeat(${N},44px) auto;gap:5px;align-items:center;width:max-content` });
      for (let i = 0; i < N; i++) { for (let j = 0; j < N; j++) { const p = i === N - 1 || j === N - 1; G.append(h('button', { type: 'button', 'aria-label': `${i + 1}, ${j + 1}: ${g[i][j]}`, 'aria-pressed': String(!!g[i][j]), style: `width:44px;height:44px;border-radius:8px;cursor:pointer;border:2px solid ${p ? 'var(--acc)' : 'var(--sub)'};background:${g[i][j] ? 'var(--ink)' : 'var(--card)'};${hit && R[0] === i && C[0] === j ? 'outline:4px solid var(--ng);outline-offset:2px' : ''}`, onclick: () => { g[i][j] ^= 1; const k = i * N + j; f.has(k) ? f.delete(k) : f.add(k); shown = false; msg.textContent = ''; draw(); } })); } G.append(h('span', { class: 'lbl ng' }, R.includes(i) ? '← ' + t('odd') : '')); }
      for (let j = 0; j < N; j++) G.append(h('span', { class: 'lbl ng', style: 'text-align:center;font-size:12px' }, C.includes(j) ? t('odd') : ''));
      box.replaceChildren(G);
    }
    function check() {
      shown = true; draw(); const [R, C] = odd();
      if (!R.length && !C.length) { msg.className = 'msg ' + (f.size ? 'ng' : 'ok'); msg.textContent = t('none'); if (f.size) api.done(2); }
      else if (R.length === 1 && C.length === 1) { msg.className = 'msg'; msg.textContent = t('found', { r: R[0] + 1, c: C[0] + 1 }); if (f.size === 1) api.done(0); }
      else { msg.className = 'msg ng'; msg.textContent = t('two', { r: R.length, c: C.length }); if (f.size > 1) api.done(1); }
    }
    init();
  });

  /* ハミング(7,4)。場所は「どの円に入っているか」のビット（A=1, B=2, C=4） */
  add('hamming', (el, t, api) => {
    const P = { 7: [320, 178], 3: [320, 96], 5: [246, 226], 6: [394, 226], 1: [214, 108], 2: [426, 108], 4: [320, 300] }, C = [[1, 'A', 270, 144], [2, 'B', 370, 144], [4, 'C', 320, 232]], DATA = [7, 3, 5, 6];
    let v, orig, st, odd, at; const stage = h('div'), msg = h('div', { 'aria-live': 'polite' }), ctl = h('div', { class: 'row' });
    el.append(stage, ctl, msg);
    const par = () => { for (const p of [1, 2, 4]) v[p] = DATA.filter(d => d & p).reduce((a, d) => a ^ v[d], 0); };
    const init = () => { v = { 7: 1, 3: 0, 5: 1, 6: 1 }; par(); st = 0; odd = []; at = 0; show(); };
    function tap(k) { if (st === 0 && DATA.includes(k)) { v[k] ^= 1; par(); } else if (st === 1) v[k] ^= 1; show(); }
    function recv() {
      odd = C.filter(([b]) => Object.keys(P).filter(k => k & b).reduce((a, k) => a ^ v[k], 0)); at = odd.reduce((a, o) => a | o[0], 0);
      const n = Object.keys(P).filter(k => v[k] !== orig[k]).length; if (at) v[at] ^= 1; st = 2;
      const ok = Object.keys(P).every(k => v[k] === orig[k]); show(ok); if (n === 1 && ok) api.done(0); if (n === 2 && !ok) api.done(1);
    }
    function show(ok) {
      const g = svg(640, 356, { 'aria-label': 'Hamming(7,4)', style: 'max-width:560px;margin:0 auto' });
      C.forEach(([b, n, x, y]) => { const o = st === 2 && odd.some(q => q[0] === b); g.append(s('circle', { cx: x, cy: y, r: 112, class: o ? 'lnr' : 'ln', style: o ? 'fill:var(--ng);fill-opacity:.1' : '' })); });
      g.append(txt(150, 60, 'A', 'xl b m'), txt(490, 60, 'B', 'xl b m'), txt(446, 330, 'C', 'xl b m'));
      Object.keys(P).map(Number).forEach(k => { const [x, y] = P[k], d = DATA.includes(k), ch = st > 0 && orig && v[k] !== orig[k], can = st === 1 || (st === 0 && d);
        const e = s('g', can ? { 'data-hit': 1, role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-label': String(v[k]) } : {}, s('circle', { cx: x, cy: y, r: 23, class: ch ? 'bxr' : d ? 'bxb' : 'bx', ...(st === 2 && at === k ? { 'stroke-width': 5 } : {}) }), txt(x, y + 7, v[k], 'm l b mono'));
        if (st === 2 && at === k) e.append(s('circle', { cx: x, cy: y, r: 29, class: 'lng' }));
        if (can) { e.addEventListener('click', () => tap(k)); e.addEventListener('keydown', z => { if (z.key === 'Enter' || z.key === ' ') { z.preventDefault(); tap(k); } }); } g.append(e); });
      stage.replaceChildren(g);
      ctl.replaceChildren(st === 0 ? btn(t('send'), () => { orig = { ...v }; st = 1; show(); }, 'primary') : st === 1 ? btn(t('fix'), recv, 'primary') : btn(t('again'), init));
      const p = (x, c) => h('p', { class: 'msg ' + (c || '') }, x);
      msg.replaceChildren(...(st === 0 ? [p(t('data'))] : st === 1 ? [p(t('flip'))] : [p(t('odd', { x: odd.length ? odd.map(o => o[1]).join('、') : t('none') })), at ? p(t('one')) : p(t('same')), at || !ok ? p(ok ? t('good') : t('wrong'), ok ? 'ok' : 'ng') : null].filter(Boolean)));
    }
    init();
  });
})();
