/* ブルームフィルタと、HyperLogLog（ちがう人を数える） */
(() => {
  const { add, h, s, svg, txt, box, line, btn, pick, slider } = window.CS;
  const mix = x => { x = Math.imul(x ^ x >>> 16, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return (x ^ x >>> 16) >>> 0; };
  const hash = (w, seed) => { let x = 5 ^ Math.imul(seed + 1, 0x9e3779b1); for (const c of w) x = Math.imul(x ^ c.codePointAt(0), 16777619); return mix(x); };
  const places = (w, m) => { const p = []; for (let i = 0; p.length < 3; i++) { const v = hash(w, i) % m; if (!p.includes(v)) p.push(v); } return p; };
  window.CS.bloom = { places };

  add('bloom', (el, t, api) => {
    let m = 32, B, IN, w = t('w0'), last = null; const reset = () => { B = Array(m).fill(0); IN = []; last = null; }; reset();
    const inp = h('input', { type: 'text', class: 'in', value: w, maxlength: 12, 'aria-label': t('word'), style: 'width:150px;font-family:inherit', oninput: () => { w = inp.value.trim(); } }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t('start')), view = h('div'), inl = h('p', { class: 'lbl' });
    const all = p => p.join('、'), put = x => { const p = places(x, m), n = p.filter(i => !B[i]).length; p.forEach(i => { B[i] = 1; }); if (!IN.includes(x)) IN.push(x); last = { w: x, p }; msg.innerHTML = t.html(n ? 'mput' : 'mput0', { w: x, p: all(p), n }); };
    const find = x => { const p = places(x, m), z = p.filter(i => !B[i]); last = { w: x, p, q: 1 }; msg.innerHTML = t.html(z.length ? 'mno' : IN.includes(x) ? 'myes' : 'mfp', { w: x, p: all(z) }); if (z.length) api.done(1); else if (IN.includes(x)) { if (IN.length >= 6) api.done(0); } else api.done(2); };
    const go = f => () => { if (!w) return; f(w); draw(); };
    el.append(h('div', { class: 'row', style: 'gap:6px' }, ...['w0', 'w1', 'w2', 'w3', 'w4', 'w5', 't0', 't1', 't2', 't3', 't4', 't5'].map(k => btn(t(k), () => { w = inp.value = t(k); draw(); }, 'sm'))),
      h('div', { class: 'row' }, inp, btn(t('put'), go(put), 'primary'), btn(t('find'), go(find)), btn(t('many'), () => { for (let i = 0; i < 6; i++) put(t('w' + i)); w = inp.value = t('w5'); draw(); }, 'sm'), btn(t('clear'), () => { reset(); msg.textContent = t('start'); draw(); }, 'sm')),
      h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('size')), pick([16, 32, 64].map(n => [n, t('sizev', { n })]), m, v => { m = v; reset(); msg.textContent = t('start'); draw(); }).el), view, msg, inl);
    function draw() {
      const C = 16, R = m / C, g = svg(480, 112 + R * 56, { 'aria-label': t('aria') }), X = i => 7 + (i % C) * 29.2, Y = i => 96 + (i / C | 0) * 56;
      if (last) { const c = last.q ? 'b' : 'a'; g.append(box(150, 6, 180, 38, 'bx bx' + c), txt(240, 31, last.w, 'm b')); last.p.forEach((p, i) => { g.append(line(180 + i * 60, 44, X(p) + 13, Y(p) - 2, 'ln ln' + c)); }); }
      B.forEach((b, i) => { const on = last && last.p.includes(i); g.append(box(X(i), Y(i), 26.5, 34, 'bx' + (b ? ' bxk' : '')), txt(X(i) + 13.2, Y(i) + 23, b, 'm b mono' + (b ? ' inv' : '')), txt(X(i) + 13.2, Y(i) + 48, i, 'm s mono')); if (on) g.append(s('rect', { x: X(i) - 2, y: Y(i) - 2, width: 30.5, height: 38, rx: 8, style: `fill:none;stroke:var(${last.q ? b ? '--blue' : '--ng' : '--acc'});stroke-width:4` })); });
      view.replaceChildren(g); inl.textContent = `${t('ones', { p: Math.round(B.reduce((a, b) => a + b, 0) / m * 100) })}　${t('in')}: ${IN.join('、') || t('none')}`;
    }
    draw();
  });

  add('bloomrate', (el, t, api) => {
    let b = 8, k = 2; const rate = (b, k) => (1 - Math.exp(-k / b)) ** k, best = b => { let r = 1; for (let i = 2; i <= 16; i++) if (rate(b, i) < rate(b, r)) r = i; return r; }, view = h('div'), pc = v => (v * 100).toFixed(v >= .1 ? 0 : v >= .01 ? 1 : v >= .001 ? 2 : 3) + '%'; const hit = new Set();
    el.append(slider(t('bpi'), 2, 20, 1, b, v => v, v => { b = v; draw(true); }).el, slider(t('k'), 1, 16, 1, k, v => v, v => { k = v; draw(true); }).el, view);
    function draw(u) {
      const g = svg(480, 320, { 'aria-label': t('aria') }), X = i => 66 + (i - 1) * 26.6, Y = p => 24 + Math.min(4.4, -Math.log10(p)) * 56, K = best(b), p = rate(b, k), one = 1 - Math.exp(-k / b);
      [1, .1, .01, .001, .0001].forEach((v, i) => g.append(line(54, Y(v), 474, Y(v), 'ln lns'), txt(48, Y(v) + 5, ['100%', '10%', '1%', '0.1%', '0.01%'][i], 'e s mono')));
      for (let i = 1; i <= 16; i++) g.append(txt(X(i), 290, i, 'm s mono' + (i === k ? ' b' : ''))); g.append(txt(264, 314, t('x'), 'm s'));
      g.append(s('path', { d: 'M' + Array.from({ length: 16 }, (_, i) => X(i + 1) + ',' + Y(rate(b, i + 1)).toFixed(1)).join('L'), class: 'ln lnb', style: 'fill:none;stroke-width:3' }));
      g.append(line(X(K), Y(1), X(K), 272, 'ln lng dash'), s('circle', { cx: X(k), cy: Y(p), r: 8, class: 'fa' }));
      const rd = (l, v, c) => h('div', {}, h('span', {}, l), h('b', { class: c || '' }, v));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('fp'), pc(p), p < .01 ? 'ok' : ''), rd(t('ones'), Math.round(one * 100) + '%'), rd(t('best'), t('bestv', { k: K })), rd(t('mb'), (b / 8).toFixed(2) + ' MB')), g, h('p', { class: 'msg', 'aria-live': 'polite' }, t(k === K ? 'good' : k < K ? 'few' : 'over')));
      if (!u) return; if (b === 10 && p < .01) api.done(0); if (k === K) { hit.add(b); if (hit.size >= 2) api.done(1); } if (p < .001) api.done(2);
    }
    draw();
  });

  add('uniq', (el, t, api) => {
    let m = 16, n = 0, R, salt = 7; const view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' });
    const see = i => { const a = mix(Math.imul(i + 1, 0x9e3779b1) ^ salt), b = mix(a ^ 0x5bd1e995 + i), j = a % m, z = Math.clz32(b) + 1; if (z > R[j]) { R[j] = z; return j; } return -1; };
    const est = () => { if (!n) return 0; if (m === 1) return 2 ** (R[0] - 1); const al = m === 16 ? .673 : .7213 / (1 + 1.079 / m), z = R.filter(r => !r).length, E = al * m * m / R.reduce((a, r) => a + 2 ** -r, 0); return Math.round(E <= 2.5 * m && z ? m * Math.log(m / z) : E); };
    const reset = () => { n = 0; R = Array(m).fill(0); salt = salt * 31 + 11 | 0; msg.textContent = t('sorry'); }; reset();
    const come = k => { const c = new Set(); for (let i = 0; i < k; i++) { const j = see(n + i); if (j >= 0) c.add(j); } n += k; msg.innerHTML = t.html('madd', { n: k.toLocaleString(), c: c.size }) + (m === 1 ? '<br>' + t.html('one') : ''); if (n >= 1000) { if (m === 1) api.done(0); if (m === 256) api.done(1); } draw(); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('boxes')), pick([1, 16, 256].map(v => [v, t('bv', { n: v })]), m, v => { m = v; reset(); draw(); }).el), h('div', { class: 'row' }, ...[10, 1000, 100000].map((k, i) => btn(t('add', { n: k.toLocaleString() }), () => come(k), i === 1 ? 'primary' : '')), btn(t('again'), () => { if (!n) return; let c = 0; for (let i = 0; i < n; i++) if (see(i) >= 0) c++; if (!c) { msg.textContent = t('magain'); api.done(2); } draw(); }, 'sm'), btn(t('clear'), () => { reset(); draw(); }, 'sm')), view, msg);
    function draw() {
      const e = est(), d = n ? (e - n) / n * 100 : 0, rd = (l, v) => h('div', {}, h('span', {}, l), h('b', {}, v)), max = 22;
      view.replaceChildren(h('div', { class: 'read' }, rd(t('real'), n.toLocaleString()), rd(t('est'), e.toLocaleString()), rd(t('err'), n ? (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d).toFixed(1) + '%' : '—')), h('p', { class: 'lbl', style: 'margin-bottom:4px' }, t('grid')),
        h('div', { class: 'mono', style: `display:grid;grid-template-columns:repeat(${m === 1 ? 1 : 16},minmax(0,1fr));gap:2px;font-size:${m === 256 ? 11 : 15}px;text-align:center;${m === 1 ? 'width:72px' : ''}` }, ...R.map(r => h('span', { style: `padding:${m === 256 ? 0 : 6}px 0;border-radius:4px;background:color-mix(in srgb,var(--bluesoft) ${Math.min(100, r / max * 160)}%,var(--soft))` }, r))));
    }
    draw();
  });
})();
