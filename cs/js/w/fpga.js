/* 技術の紹介「FPGA」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), F = n => n.toLocaleString('en-US');

  const PF = { katsu: 128, mata: 254, tasu: 232, kisu: 150 };
  add('fplut', (el, t, api) => {
    let M = Array(8).fill(0), I = [1, 0, 1], u = 0; const view = h('div'), val = () => M.reduce((q, b, i) => q + (b << i), 0), dn = {}, vk = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('hon')), ...['katsu', 'mata'].map(k => btn(t(k), () => { u = 1; M = M.map((_, i) => PF[k] >> i & 1); draw(); })), btn(t('kesu'), () => { M.fill(0); draw(); })), view, slider(t('iriguchi'), 2, 7, 1, 3, v => t('hon2', { n: v }), v => { ks(+v); if (+v === 6) api.done(1); }).el, vk);
    function ks(k) { const c = 2 ** k, dg = Math.floor(c * Math.log10(2)) + 1; vk.replaceChildren(h('div', { class: 'read' }, rd(t('masu'), t('ko', { n: c })), rd(t('shurui'), c <= 32 ? t('tori', { n: F(2 ** c) }) : t('keta', { n: dg })))); }
    function draw() {
      const x = I[0] * 4 + I[1] * 2 + I[2], g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(txt(60, 14, 'A B C', 'm s mono'), txt(250, 14, t('memo'), 'm s')); for (let i = 0; i < 8; i++) { const y = 20 + i * 26, on = i === x, G = s('g', { tabindex: 0, role: 'button', 'aria-label': t('kaeru', { n: i }), style: 'cursor:pointer' }, s('rect', { x: 218, y, width: 64, height: 23, rx: 4, class: on ? 'bxa' : M[i] ? 'bxb' : 'bx' }), txt(250, y + 16, M[i], 'm b mono')); const go = () => { M[i] ^= 1; u = 1; draw(); }; G.addEventListener('click', go); G.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); g.append(txt(60, y + 16, i.toString(2).padStart(3, '0').split('').join(' '), on ? 'm b mono ac' : 'm s mono'), line(100, y + 11, 214, y + 11, on ? 'lna' : 'ln', { opacity: on ? 1 : .35 }), G); if (on) g.append(path(`M286 ${y + 11}C340 ${y + 11} 330 124 376 124`, 'lna', { style: 'fill:none;stroke-width:2.6' })); } g.append(s('circle', { cx: 408, cy: 124, r: 26, class: M[x] ? 'fa' : 'bx', style: 'stroke:var(--ink2)' }), txt(408, 131, M[x], 'm b mono', M[x] ? { style: 'fill:var(--bg);font-weight:700' } : {}), txt(408, 170, t('kotae'), 'm s'));
      const v = val(), k = Object.keys(PF).find(q => PF[q] === v); view.replaceChildren(g, h('div', { class: 'row' }, ...['A', 'B', 'C'].map((n, i) => btn(n + ' = ' + I[i], () => { I[i] ^= 1; u = 1; draw(); }))), msg(t(k ? 's_' + k : v === 0 ? 's_kara' : 's_hoka'))); view.dataset.v = [v, I.join(''), M[x]].join(); if (!u) return; if (v === PF.tasu) api.done(0);
    }
    draw(); ks(3);
  });

  const NET = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [6, 7], [7, 5], [1, 7]], NB = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  add('fpplace', (el, t, api) => {
    let P, sel = -1, n = 0, sd = 1, u = 0, auto = 0; const view = h('div'), xy = c => [c % 4, c >> 2], len = (P, [a, b]) => { const [x, y] = xy(P[a]), [X, Y] = xy(P[b]); return Math.abs(x - X) + Math.abs(y - Y); }, worst = P => Math.max(...NET.map(e => len(P, e))), tot = P => NET.reduce((q, e) => q + len(P, e), 0), score = P => worst(P) * 20 + tot(P);
    function mix() { const r = rng(sd * 71 + 3); P = [...Array(12).keys()].map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]).slice(0, 8); if (worst(P) < 4) { sd++; mix(); } } mix(); el.append(view);
    const mhz = P => Math.round(1000 / (1 + worst(P) * .9));
    function anneal() { const r = rng(sd + 99); let T = 30, Q = [...P], sc = score(Q), best = [Q, sc]; for (let i = 0; i < 6000; i++) { const a = Math.floor(r() * 8), c = Math.floor(r() * 12), j = Q.indexOf(c), N = [...Q]; if (j >= 0) N[j] = Q[a]; N[a] = c; const d = score(N) - sc; if (d < 0 || r() < Math.exp(-d / T)) { Q = N; sc += d; if (sc < best[1]) best = [Q, sc]; } T *= .999; } P = best[0]; auto = 1; }
    function draw() {
      const g = svg(480, 216, { 'data-fit': 1, 'aria-label': t('aria') }), X = c => 66 + (c % 4) * 116, Y = c => 36 + (c >> 2) * 72, w = worst(P); NET.forEach(e => { const l = len(P, e), [a, b] = e, x0 = X(P[a]), y0 = Y(P[a]), x1 = X(P[b]), y1 = Y(P[b]), o = (a * 3 + b) % 5 * 4 - 8; g.append(path(`M${x0 + o} ${y0}V${y1 + o}H${x1}`, l === w ? 'lna' : 'lnb', { style: `fill:none;stroke-width:${l === w ? 3.4 : 2}`, opacity: l === w ? 1 : .55 })); }); for (let c = 0; c < 12; c++) { const i = P.indexOf(c), G = s('g', { tabindex: 0, role: 'button', 'aria-label': i >= 0 ? t('buhin', { n: NB[i] }) : t('aki'), style: 'cursor:pointer' }, s('rect', { x: X(c) - 22, y: Y(c) - 17, width: 44, height: 34, rx: 5, class: sel === c ? 'bxa' : i >= 0 ? 'bxb' : 'bx', opacity: i >= 0 || sel === c ? 1 : .5 }), txt(X(c), Y(c) + 5, i >= 0 ? NB[i] : '', 'm b mono')); const go = () => { u = 1; if (sel < 0) { sel = c; } else { if (sel !== c) { const a = P.indexOf(sel), b = P.indexOf(c); if (a >= 0) P[a] = c; if (b >= 0) P[b] = sel; if (a >= 0 || b >= 0) n++; } sel = -1; } auto = 0; draw(); }; G.addEventListener('click', go); G.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); g.append(G); }
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('makaseru'), () => { u = 1; anneal(); sel = -1; draw(); }, 'pri'), btn(t('betsu'), () => { sd++; mix(); n = 0; sel = -1; auto = 0; draw(); })), h('div', { class: 'read' }, rd(t('nagai'), t('masu', { n: w }), w <= 1 ? 'ok' : w >= 4 ? 'bad' : ''), rd(t('hayasa'), t('mhz', { n: (mhz(P) / 100).toFixed(1) }), w <= 1 ? 'ok' : '')), msg(t(auto ? 's_auto' : sel >= 0 ? 's_eranda' : w >= 4 ? 's_nagai' : w > 1 ? 's_chu' : 's_yoi'))); view.dataset.v = [w, tot(P), mhz(P), n, auto].join(); if (!u) return; if (!auto && n && w <= 2) api.done(0); if (auto) api.done(1);
    }
    draw();
  });

  add('fpflow', (el, t, api) => {
    let o = 8, p = 8, u = 0; const view = h('div'), CAP = 4096; el.append(slider(t('shigoto'), 2, 12, 1, Math.log2(o), v => t('kai', { n: F(2 ** v) }), v => { o = 2 ** v; u = 1; draw(); }).el, slider(t('narabe'), 0, 8, 1, Math.log2(p), v => t('retsu', { n: 2 ** v }), v => { p = 2 ** v; u = 1; draw(); }).el, view);
    function draw() {
      const use = o * p, ok = use <= CAP, cpu = 4 * 3e9 / o, fp = ok ? 2e8 * p : 0, g = svg(480, 116, { 'data-fit': 1, 'aria-label': t('aria') }), W = v => v > 0 ? Math.max(3, (Math.log10(v) - 6) / 5 * 330) : 0, oku = v => v >= 1e8 ? t('oku', { n: F(Math.round(v / 1e7) / 10) }) : t('man', { n: F(Math.round(v / 1e4)) }); [[t('cpu'), cpu, 'fb'], [t('fpga'), fp, 'fa']].forEach(([n, v, c], i) => { const y = 10 + i * 44; g.append(txt(98, y + 20, n, 'e s'), s('rect', { x: 106, y, width: W(v), height: 28, rx: 3, class: c }), W(v) > 240 ? txt(100 + W(v), y + 19, oku(v), 'e s', { style: 'fill:var(--bg);font-weight:700' }) : txt(114 + W(v), y + 19, v ? oku(v) : t('hairanai'), 's')); }); g.append(txt(106, 110, t('jiku'), 's'));
      const r = fp / cpu; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('basho'), t('wari', { n: Math.round(use / CAP * 100) }), ok ? '' : 'bad'), rd(t('bai'), ok ? t('baib', { n: r >= 10 ? F(Math.round(r)) : r.toFixed(1) }) : '—', r >= 1 ? 'ok' : 'bad')), msg(t(!ok ? 's_hairanai' : r < 1 ? 's_cpu' : r < 10 ? 's_sukoshi' : 's_fpga'))); view.dataset.v = [o, p, use, r.toFixed(2)].join(); if (!u) return; if (ok && r < 1) api.done(0); if (ok && r >= 30) api.done(1);
    }
    draw();
  });
})();
