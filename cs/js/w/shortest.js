/* 講座「いちばん短い説明」（コルモゴロフ複雑性） */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const grid = (B, label, W = 32) => { const H = Math.ceil(B.length / W), g = svg(480, H * 15 + 4, { 'data-fit': 1, 'shape-rendering': 'crispEdges', 'aria-label': label }); B.forEach((v, i) => g.append(s('rect', { x: i % W * 15, y: 2 + Math.floor(i / W) * 15, width: 14, height: 14, class: v ? 'fa' : 'fb', style: v ? '' : 'opacity:.35' }))); return g; };

  add('recipe', (el, t, api) => {
    /* 256個の0と1。見た目と、それを作る式の長さ */
    const N = 256, r = rng(2027), R = [...Array(N)].map(() => r() < .5 ? 1 : 0), lcg = (() => { let x = 7; return [...Array(N)].map(() => { x = (x * 75 + 74) % 65537; return x >> 8 & 1; }); })(), P = [[[...Array(N)].map((_, i) => i % 2), '"01"*128'], [[...Array(N)].map((_, i) => i % 32 < i / 8 ? 1 : 0), 'for i in range(256): print(int(i%32<i/8),end="")'], [[...Array(N)].map((_, i) => { const x = i % 32, y = i >> 5; return (x & y) === 0 ? 1 : 0; }), 'for i in range(256): print(int(i%32&i//32==0),end="")'], [lcg, 'x=7\nfor i in range(256): x=(x*75+74)%65537; print(x>>8&1,end="")'], [R, null]]; let q = 0, open = false; const view = h('div'), seen = new Set(); el.append(row(t('q'), pick(P.map((_, i) => [i, t('q' + i)]), 0, v => { q = v; open = false; draw(1); }).el), view);
    function draw(u) { const [B, src] = P[q], n = src ? src.length : N, b = btn(t(open ? 'hide' : 'show'), () => { open = !open; draw(1); }); view.replaceChildren(grid(B, t('aria')), h('div', { class: 'row' }, b), h('pre', { style: 'min-height:5.4em;white-space:pre-wrap;overflow-wrap:anywhere' }, open ? src || t('raw') : '？'), h('div', { class: 'read' }, rd(t('len'), t('ji', { n: open ? n : '？' }), open && src ? 'ok' : '')), msg(t(open ? 'e' + q : 's0'))); if (!u) return; if (open) { seen.add(q); if (seen.has(3)) api.done(0); if (seen.has(4)) api.done(1); } }
    draw();
  });

  add('beatme', (el, t, api) => {
    /* 直前の4個までの並びから、次を当てる */
    let B = [], ok = [], C; const view = h('div'), reset = () => { B = []; ok = []; C = [{}, {}, {}, {}, {}]; }; reset(); const guess = () => { for (let k = Math.min(4, B.length); k >= 0; k--) { const c = C[k][B.slice(B.length - k).join('')]; if (c && c[0] !== c[1] && c[0] + c[1] >= 2) return c[1] > c[0] ? 1 : 0; } return B.length % 2; };
    const push = v => { ok.push(guess() === v); for (let k = 0; k <= Math.min(4, B.length); k++) { const key = B.slice(B.length - k).join(''); (C[k][key] = C[k][key] || [0, 0])[v]++; } B.push(v); }; const ctl = h('div', { class: 'row' }, ...[0, 1].map(v => btn(String(v), () => { push(v); draw(1); }, 'primary')), btn(t('coin'), () => { reset(); for (let i = 0; i < 100; i++) push(Math.random() < .5 ? 1 : 0); draw(1, true); }), btn(t('re'), () => { reset(); draw(); }, 'sm')); el.append(ctl, view);
    function draw(u, coin) {
      const n = B.length, late = ok.slice(10), p = late.length ? late.filter(x => x).length / late.length : 0, g = svg(480, 100, { 'data-fit': 1, 'aria-label': t('aria') }); B.slice(-64).forEach((v, i) => { const x = 4 + i % 32 * 14.8, y = 4 + Math.floor(i / 32) * 46, j = Math.max(0, n - 64) + i; g.append(txt(x + 7, y + 16, v, 'm mono b'), s('rect', { x: x + 1, y: y + 22, width: 12, height: 12, rx: 2, class: ok[j] ? 'fr' : 'fg' })); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('n'), t('ko', { n })), rd(t('hit'), n >= 30 ? Math.round(p * 100) + '%' : '—', n < 30 ? '' : p > .6 ? 'ng' : 'ok')), msg(t(coin ? 'c' : n < 30 ? 's0' : p > .6 ? 's1' : 's2'), coin || n < 30 ? '' : p > .6 ? 'ng' : 'ok')); if (!u) return; if (!coin && n >= 40) api.done(0); if (coin) api.done(1);
    }
    draw();
  });

  add('toofew', (el, t, api) => {
    let k = 1; const view = h('div'); el.append(slider(t('k'), 1, 20, 1, k, v => t('bit', { n: v }), v => { k = +v; draw(1); }).el, view);
    function draw(u) { const f = 2 ** -(k - 1), g = svg(480, 110, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(txt(4, 16, t('l0'), 's'), s('rect', { x: 4, y: 22, width: 472, height: 26, rx: 4, class: 'fb' }), txt(4, 70, t('l1', { n: 100 - k }), 's'), s('rect', { x: 4, y: 76, width: Math.max(.5, 472 * Math.min(1, f)), height: 26, rx: 4, class: 'fa' })); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('p'), f >= 1 ? t('all') : f >= .01 ? (f * 100).toFixed(f < .1 ? 1 : 0) + '%' : t('one', { n: Math.round(1 / f).toLocaleString('ja-JP') }))), msg(t(k === 1 ? 's0' : k < 8 ? 's1' : 's2'))); if (!u) return; if (k >= 11) api.done(0); }
    draw();
  });
})();
