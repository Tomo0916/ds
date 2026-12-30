/* 単元「メモリの階層とキャッシュ」の体験ツール */
(() => {
  const { add, h, svg, s, txt, box, line, path, btn, pick, slider, rng } = window.CS;
  add('ladder', (el, t) => {
    const R = [['l1', 1, 't1', 's1'], ['l2', 5, 't2', 's2'], ['l3', 30, 't3', 's3'], ['mem', 100, 't4', 's4'], ['ssd', 8e4, 't5', 's5'], ['hdd', 1e7, 't6', 's6']], g = svg(480, 330, { 'aria-label': R.map(r => `${t(r[0])} ${t(r[2])}`).join(' / ') });
    g.append(txt(0, 16, t('h1'), 's b'), txt(320, 16, t('h2'), 'e s b'), txt(478, 16, t('h3'), 'e s b'));
    R.forEach(([k, v, a, b], i) => { const y = 34 + i * 49; g.append(txt(0, y + 12, t(k), ''), box(0, y + 19, 40 + Math.log10(v) * 54, 14, i < 3 ? 'fa' : i === 3 ? 'fb' : 'fs', 3), txt(320, y + 12, t(a), 'e'), txt(478, y + 12, t(b), 'e b')); });
    el.append(g);
  });
  add('measured', (el, t) => {
    const D = [[4, 1.82], [8, 1.83], [16, 1.84], [32, 3.04], [64, 5.85], [128, 5.88], [256, 6.13], [512, 7.05], [1024, 10.77], [2048, 20.44], [4096, 36.3], [8192, 38.58], [16384, 124.88], [32768, 136.34], [65536, 140.28], [131072, 140.75], [262144, 142.18]];
    const X = k => 44 + Math.log2(k / 4) * 26.6, Y = v => 250 - Math.log10(v) * 98, g = svg(480, 310, { 'aria-label': t('x') + ' / ' + t('y') });
    [1, 2, 5, 10, 20, 50, 100, 200].forEach(v => g.append(line(44, Y(v), 474, Y(v), 'lns'), txt(38, Y(v) + 4, v, 'e s')));
    [[4, 48, 'a', 'fx'], [48, 2048, 'b', 'fx'], [8192, 262144, 'c', 'fx']].forEach(([a, b, k], i) => { g.insertBefore(s('rect', { x: X(a), y: 18, width: X(b) - X(a), height: 236, class: 'fx', opacity: i % 2 ? .55 : 1 }), g.firstChild); g.append(txt((X(a) + X(b)) / 2, k === 'c' ? 240 : 44, t(k), 'm b')); });
    g.append(path(D.map((d, i) => `${i ? 'L' : 'M'}${X(d[0]).toFixed(1)} ${Y(d[1]).toFixed(1)}`).join(''), 'lna')); D.forEach(d => g.append(s('circle', { cx: X(d[0]), cy: Y(d[1]), r: 4, class: 'fa' })));
    [[4, '4KB'], [32, '32KB'], [256, '256KB'], [2048, '2MB'], [16384, '16MB'], [131072, '128MB']].forEach(([k, l]) => g.append(line(X(k), 250, X(k), 256, 'ln'), txt(X(k), 272, l, 'm s')));
    g.append(txt(0, 12, t('y'), 's'), txt(474, 298, t('x'), 'e s')); el.append(g);
  });
  add('cachesim', (el, t, api) => {
    let mode = 'row', nl = 4, seq, i, c, H, M, log, tm = null; const seen = new Set(), loops = new Set(), view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const sl = slider(t('nl'), 2, 8, 1, nl, v => String(v), v => { nl = v; init(); });
    el.append(pick([['row', t('row')], ['col', t('col')], ['rand', t('rand')], ['loop', t('loop', { n: 'n' })]], mode, v => { mode = v; init(); }).el, sl.el, h('div', { class: 'row' }, btn(t('step'), () => { stop(); step(); draw(); }), btn(t('run'), () => { stop(); while (i < seq.length) step(); draw(); }, 'primary'), btn(t('again'), init, 'sm')), msg, view);
    const stop = () => { clearInterval(tm); tm = null; };
    function init() {
      sl.el.hidden = mode !== 'loop'; const r = rng(4); c = []; i = H = M = 0; log = {};
      seq = mode === 'row' ? [...Array(64).keys()] : mode === 'col' ? [...Array(64).keys()].map(k => (k % 8) * 8 + (k >> 3)) : mode === 'rand' ? Array.from({ length: 64 }, () => Math.floor(r() * 64)) : Array.from({ length: 64 }, (_, k) => (k % nl) * 4 + Math.floor(k / nl) % 4);
      draw();
    }
    function step() { if (i >= seq.length) return; const a = seq[i++], L = a >> 2, at = c.indexOf(L), ok = at >= 0; if (ok) c.splice(at, 1); c.unshift(L); if (c.length > 4) c.pop(); ok ? H++ : M++; log = { a, ok }; if (i === seq.length) { seen.add(mode); if (seen.has('row') && seen.has('col')) api.done(0); if (mode === 'loop') { loops.add(nl); if (loops.has(4) && loops.has(5)) api.done(1); } } }
    function draw() {
      const cell = a => h('span', { class: 'cell ' + (log.a === a ? (log.ok ? 'g' : 'r') : c.includes(a >> 2) ? 'b' : ''), style: `min-width:0;font-size:13px;padding:5px 0;${a % 4 === 3 ? 'margin-right:6px;' : ''}${log.a === a ? 'outline:2px solid currentColor' : ''}` }, a);
      msg.innerHTML = (log.a === undefined ? '' : `<b class="${log.ok ? 'ok' : 'ng'}">${log.ok ? t('hit') : t('miss')}</b>　`) + t.html('res', { h: H, m: M, t: H + M * 100 });
      view.replaceChildren(h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px 28px' }, h('div', { style: 'flex:1 1 300px;max-width:380px' }, h('p', { class: 'lbl' }, t('mem')), h('div', { style: 'display:grid;grid-template-columns:repeat(8,1fr);gap:3px' }, ...Array.from({ length: 64 }, (_, a) => cell(a)))), h('div', { style: 'flex:1 1 200px' }, h('p', { class: 'lbl' }, t('cache')), h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-width:300px' }, ...Array.from({ length: 4 }, (_, k) => h('div', { style: 'border:2px solid var(--line);border-radius:8px;min-height:120px;padding:4px;display:grid;gap:3px;align-content:start' }, ...(c[k] === undefined ? [] : [0, 1, 2, 3].map(q => cell(c[k] * 4 + q)))))))));
    }
    init();
  });
})();

/* 何を捨てるか：LRU、古い順、先を知っている場合 */
(() => {
  const { add, h, s, svg, txt, pick, slider } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), SQ = ['ABACABADABACAEABACAD', 'ABCDABCDABCDABCDABCD', 'ABCDABEABCDEABCDABEA'];
  add('evict', (el, t, api) => {
    let q = 0, m = 0, z = 3; const view = h('div'), res = {};
    const run = (a, m, z) => { const c = [], out = []; let hit = 0; [...a].forEach((x, i) => { const k = c.findIndex(e => e.x === x); let ev = null; if (k >= 0) { hit++; c[k].use = i; } else { if (c.length === z) { let w = 0; if (m === 0) c.forEach((e, j) => { if (e.use < c[w].use) w = j; }); if (m === 1) c.forEach((e, j) => { if (e.in < c[w].in) w = j; }); if (m === 2) { const nx = c.map(e => { const p = a.indexOf(e.x, i + 1); return p < 0 ? 999 : p; }); w = nx.indexOf(Math.max(...nx)); } ev = c[w].x; c[w] = { x, in: i, use: i }; } else c.push({ x, in: i, use: i }); } out.push({ x, ok: k >= 0, c: c.map(e => e.x), ev }); }); return { out, hit }; };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('seq')), pick([0, 1, 2].map(i => [i, t('q' + i)]), 0, v => { q = v; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('how')), pick([0, 1, 2].map(i => [i, t('m' + i)]), 0, v => { m = v; draw(); }).el), slider(t('z'), 2, 5, 1, z, v => t('zk', { n: v }), v => { z = v; draw(); }).el, view);
    function draw() {
      const a = SQ[q], { out, hit } = run(a, m, z), S = svg(480, 62 + z * 30, { 'aria-label': t('aria') }); S.append(txt(2, 21, t('read'), 's')); out.forEach((o, i) => { const x = 42 + i * 21.9; S.append(s('rect', { x, y: 3, width: 19, height: 26, rx: 5, style: `fill:var(${o.ok ? '--ok' : '--ng'})` }), txt(x + 9.5, 21, o.x, 'm b', { style: 'fill:var(--card)' })); for (let k = 0; k < z; k++) { const nw = !o.ok && o.c[k] === o.x; S.append(s('rect', { x, y: 42 + k * 30, width: 19, height: 26, rx: 4, style: `fill:var(${nw ? '--accsoft' : o.c[k] ? '--soft' : '--card'});stroke:var(${nw ? '--acc' : '--line'})` }), txt(x + 9.5, 60 + k * 30, o.c[k] || '', 'm s mono')); } }); S.append(txt(2, 60, t('box'), 's'));
      res[q + '' + m + z] = hit; if (q === 0 && res['003'] !== undefined && res['013'] !== undefined) api.done(0); if (q === 1 && m === 0 && z === 3) api.done(1); if (q === 1 && res['10' + z] !== undefined && res['12' + z] !== undefined && z < 4) api.done(2);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('hit'), `${hit} / 20`, hit >= 10 ? 'ok' : 'ng')), S, msg(t(m === 2 ? 's2' : q === 1 && z < 4 ? 's3' : z === 5 || (q === 1 && z >= 4) ? 's4' : q === 2 ? 's5' : 's' + m)));
    }
    draw();
  });
})();
