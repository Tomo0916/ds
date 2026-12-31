/* 講座「命令の、言葉づかい」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  /* RISC-V（RV32I）の、本物の並べ方 */
  const FM = { add: ['r', 0x33, 0, 0], sub: ['r', 0x33, 0, 32], addi: ['i', 0x13, 0], lw: ['i', 0x03, 2] }, bin = (v, n) => (v >>> 0).toString(2).padStart(32, '0').slice(32 - n), enc = (op, d, a, b, im) => { const [f, o, f3, f7] = FM[op]; return f === 'r' ? [['f7', bin(f7, 7)], ['b', bin(b, 5)], ['a', bin(a, 5)], ['f3', bin(f3, 3)], ['d', bin(d, 5)], ['op', bin(o, 7)]] : [['im', bin(im, 12)], ['a', bin(a, 5)], ['f3', bin(f3, 3)], ['d', bin(d, 5)], ['op', bin(o, 7)]]; };
  window.CSisa = { enc };
  add('isenc', (el, t, api) => {
    let op = 'addi', d = 3, a = 1, b = 2, im = 5, u = 0; const view = h('div'), ctl = h('div'); el.append(h('div', { class: 'row' }, pick(Object.keys(FM).map(k => [k, t('o_' + k)]), op, v => { op = v; u = 1; ctrl(); draw(); }).el), ctl, view);
    const reg = (n, get, set) => slider(t(n), 0, 31, 1, get(), v => 'x' + v, v => { set(+v); u = 1; draw(); }).el; function ctrl() { ctl.replaceChildren(reg('saki', () => d, v => { d = v; }), reg('moto1', () => a, v => { a = v; }), FM[op][0] === 'r' ? reg('moto2', () => b, v => { b = v; }) : slider(t('kazu'), -2048, 2047, 1, im, v => v, v => { im = +v; u = 1; draw(); }).el); }
    function draw() {
      const F = enc(op, d, a, b, im), CL = { f7: 'fr', b: 'fb', im: 'fg', a: 'fb', f3: 'fr', d: 'fa', op: 'fr' }, g = svg(480, 112, { 'data-fit': 1, 'aria-label': t('aria') }); let x = 0; F.forEach(([k, v]) => { const x0 = 8 + x * 14.5; [...v].forEach(c => { g.append(s('rect', { x: 8 + x * 14.5, y: 24, width: 13, height: 26, rx: 2, class: CL[k], opacity: c === '1' ? 1 : .25 }), txt(14.5 + x * 14.5, 42, c, 'm s mono')); x++; }); const w = v.length * 14.5, lo = { f7: 0, b: 1, a: 0, im: 0, f3: 1, d: 0, op: 1 }[k]; g.append(line(x0 + 1, 56, x0 + w - 3, 56, 'ln'), txt(x0 + w / 2 - 1, lo ? 92 : 72, t('k_' + k), 'm s')); if (lo) g.append(line(x0 + w / 2 - 1, 56, x0 + w / 2 - 1, 78, 'ln', { opacity: .4 })); }); g.append(txt(8, 16, t('kami'), 's'), txt(470, 16, t('shimo'), 'e s'));
      const all = F.map(f => f[1]).join(''), hx = parseInt(all, 2).toString(16).toUpperCase().padStart(8, '0'), as = FM[op][0] === 'r' ? `${op} x${d}, x${a}, x${b}` : op === 'lw' ? `lw x${d}, ${im}(x${a})` : `addi x${d}, x${a}, ${im}`; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kotoba'), as), rd(t('ji16'), hx)), msg(t(op === 'addi' && im < 0 ? 's_minus' : d === 0 ? 's_zero' : 's_' + op, { d, a, b, i: im }))); view.dataset.v = [as, hx].join(); if (!u) return; if (op === 'addi' && im === -1) api.done(0); if (op === 'add' && d === 5 && a === 5 && b === 6) api.done(1);
    }
    ctrl(); draw();
  });

  add('iscut', (el, t, api) => {
    let m = 'a', n = 1, u = 0; const R = rng(9), LN = Array.from({ length: 14 }, () => [1, 2, 2, 3, 3, 4, 5, 6, 7][Math.floor(R() * 9)]), view = h('div'); const go = new Set(); el.append(h('div', { class: 'row' }, pick([['a', t('soroi')], ['b', t('barabara')]], m, v => { m = v; n = 1; u = 1; draw(); }).el), view);
    function draw() {
      const N = 40, L = m === 'a' ? Array(10).fill(4) : (() => { const o = []; let t0 = 0; for (const l of LN) { if (t0 + l > N) break; o.push(l); t0 += l; } return o; })(), P = []; L.reduce((q, l) => (P.push(q), q + l), 0); const g = svg(480, 118, { 'data-fit': 1, 'aria-label': t('aria') }), known = m === 'a' ? Math.min(L.length, n * 8) : Math.min(L.length, n); for (let i = 0; i < N; i++) { const x = 10 + i % 20 * 23, y = 10 + Math.floor(i / 20) * 50, k = P.findIndex((p, j) => i >= p && i < p + L[j]), ok = k >= 0 && k < known; g.append(s('rect', { x, y, width: 22, height: 34, class: ok ? (k % 2 ? 'fb' : 'fg') : 'fs', opacity: ok ? .8 : .22 })); if (ok && i === P[k]) g.append(txt(x + 11, y + 22, k + 1, 'm b')); if (!ok) g.append(txt(x + 11, y + 22, '?', 'm s')); }
      const end = known === L.length; view.replaceChildren(g, h('div', { class: 'row' }, btn(t(end ? 'hajime' : 'susumu'), () => { u = 1; n = end ? 1 : n + 1; draw(); }, 'pri')), h('div', { class: 'read' }, rd(t('jikan'), t('kai', { n })), rd(t('mitsuketa'), t('ko', { n: known, m: L.length }))), msg(t(m === 'a' ? 's_soroi' : end ? 's_owari' : 's_bara'))); view.dataset.v = [m, n, known, L.length, L.join('')].join(); if (!u) return; if (end) { go.add(m); if (m === 'b') api.done(0); if (go.size === 2) api.done(1); }
    }
    draw();
  });

  /* 作りものの小さな仕事：いちどに覚えておく値の数が、多くなったり、少なくなったりする */
  const spill = (() => { const memo = {}; return K => memo[K] ??= (() => { const r = rng(31), N = 1200, live = []; let id = 0, inr = [], sp = 0; const mem = new Set(); for (let i = 0; i < N; i++) { const want = 9 + 7 * Math.sin(i / 60) + 5 * Math.sin(i / 17); while (live.length > Math.max(2, want)) { const q = live.splice(Math.floor(r() * live.length * .5), 1)[0]; inr = inr.filter(z => z !== q); mem.delete(q); } const touch = q => { if (inr.includes(q)) { inr = inr.filter(z => z !== q); inr.push(q); return; } if (mem.has(q)) sp++; if (inr.length >= K) { const o = inr.shift(); if (!mem.has(o)) { mem.add(o); sp++; } } inr.push(q); }; for (let k = 0; k < 2 && live.length; k++) touch(live[Math.floor(live.length * (1 - r() * r()))] ?? live[0]); live.push(++id); touch(id); } return sp / N; })(); })();
  window.CSisa.spill = spill;
  add('isreg', (el, t, api) => {
    let k = 3, u = 0; const view = h('div'), seen = new Set(); el.append(slider(t('hako'), 2, 7, 1, k, v => t('ko', { n: 2 ** v }), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const K = 2 ** k, sp = spill(K), left = 32 - 10 - 2 * k, g = svg(480, 128, { 'data-fit': 1, 'aria-label': t('aria') }), W = 14.4; let x = 10; [['f_op', 10, 'fr'], ['f_saki', k, 'fa'], ['f_moto', k, 'fb'], ['f_nokori', left, 'fg']].forEach(([n, w, c]) => { g.append(s('rect', { x, y: 10, width: w * W - 2, height: 30, rx: 3, class: c, opacity: .8 }), txt(x + w * W / 2, 30, w, 'm b'), txt(x + w * W / 2, n === 'f_moto' ? 70 : 56, t(n), 'm s')); x += w * W; }); const w = Math.min(456, sp / 1.25 * 456); g.append(txt(10, 88, t('modoshi'), 's'), s('rect', { x: 10, y: 96, width: Math.max(2, w), height: 20, rx: 3, class: 'fr' }));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('yomikaki'), t('kai', { n: (sp * 100).toFixed(0) }), sp < .05 ? 'ok' : sp > .4 ? 'bad' : ''), rd(t('kazu'), '±' + (2 ** (left - 1)).toLocaleString('en-US'))), msg(t(k <= 3 ? 's_sukunai' : k === 4 ? 's_16' : k === 5 ? 's_32' : 's_ooi'))); view.dataset.v = [K, sp.toFixed(3), left].join(); if (!u) return; seen.add(k); if (seen.size >= 4) api.done(0);
    }
    draw();
  });
})();
