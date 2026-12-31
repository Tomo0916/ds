/* 講座「小数1つに、全部しまう」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const CL = ['fa', 'fb', 'fg'], NM = 'ABC';
  // 区間 [lo, lo+w) を、色で3つに分けた帯
  const bar = (g, y, hh, P, k, hl) => { let x = 10; P.forEach((p, i) => { const w = p * 460; g.append(s('rect', { x, y, width: Math.max(.5, w - 1.5), height: hh, rx: 3, class: CL[i], opacity: hl === undefined || hl === i ? .85 : .25 })); if (w > 15) g.append(txt(x + w / 2, y + hh / 2 + 5, NM[i], 'm b')); x += w; }); };

  add('arzoom', (el, t, api) => {
    let pa = 60, S = '', u = 0; const view = h('div'); el.append(slider(t('pa'), 30, 96, 2, pa, v => v + '%', v => { pa = +v; S = ''; u = 1; draw(); }).el, view);
    function draw() {
      const P = [pa / 100, (1 - pa / 100) * .6, (1 - pa / 100) * .4], g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }); let lw = 0, lo = 0, w = 1; const st = []; for (const c of S) { const i = NM.indexOf(c); let a = lo; for (let k = 0; k < i; k++) a += w * P[k]; lo = a; w *= P[i]; lw += -Math.log2(P[i]); st.push([lo, w, i]); } const L = S.slice(-3), base = S.length - L.length; for (let r = 0; r <= L.length; r++) { const y = 8 + r * 52, i = r < L.length ? NM.indexOf(L[r]) : undefined; bar(g, y, 30, P, r, i); if (i !== undefined) { let x = 10; for (let k = 0; k < i; k++) x += P[k] * 460; const x2 = x + P[i] * 460; g.append(path(`M${x} ${y + 31}L10 ${y + 51}M${x2 - 1.5} ${y + 31}L470 ${y + 51}`, 'ln', { opacity: .6 })); } }
      const bits = S ? Math.ceil(lw) + 1 : 0, f = v => v.toFixed(Math.min(12, Math.max(3, Math.ceil(-Math.log10(w)) + 2))); view.replaceChildren(g, h('div', { class: 'row' }, ...[0, 1, 2].map(i => btn(NM[i], () => { if (S.length < 40) S += NM[i]; u = 1; draw(); })), btn(t('kesu'), () => { S = ''; u = 1; draw(); })), h('p', { class: 'mono', style: 'word-break:break-all;margin:6px 0;min-height:1.6em' }, S || '…'), h('div', { class: 'read' }, rd(t('haba'), S ? f(lo) + ' 〜 ' + f(lo + w) : '0 〜 1')), h('div', { class: 'read' }, rd(t('nagasa'), t('moji', { n: S.length })), rd(t('iru'), t('bit', { n: bits }), S.length > 4 && bits < S.length ? 'ok' : '')), msg(t(!S ? 's0' : bits < S.length ? 's_mijikai' : S.length < 4 ? 's_hajime' : 's_futsuu', { n: S.length, b: bits }))); view.dataset.v = [pa, S, bits, lw.toFixed(2)].join(); if (!u) return; if (S.length >= 12 && bits * 2 <= S.length) api.done(0); if (S.length >= 5 && bits >= S.length * 2) api.done(1);
    }
    draw();
  });

  const DP = [.5, .3, .2], QS = ['BACAB', 'CABBA', 'AACBA', 'BBAAC'];
  add('ardecode', (el, t, api) => {
    let q = 0, got = '', ms = 0, u = 0, okn = 0; const view = h('div'), enc = z => { let lo = 0, w = 1; for (const c of z) { const i = NM.indexOf(c); for (let k = 0; k < i; k++) lo += w * DP[k]; w *= DP[i]; } return lo + w * .45; }; el.append(view);
    function draw() {
      const X = enc(QS[q]), g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }); let lo = 0, w = 1; const rows = [...got].slice(-2), off = got.length - rows.length; for (let n = 0; n <= got.length; n++) { const pos = (X - lo) / w, r = n - off, y = 26 + r * 72, i = n < got.length ? NM.indexOf(got[n]) : undefined; if (r >= 0) { bar(g, y, 34, DP, n, i); g.append(path(`M${10 + pos * 460 - 6} ${y - 12}h12l-6 10z`, 'fk'), line(10 + pos * 460, y - 4, 10 + pos * 460, y + 34, 'lnk', { 'stroke-width': 2 }), txt(10, y + 50, lo.toFixed(4), 's'), txt(470, y + 50, (lo + w).toFixed(4), 'e s')); } if (i !== undefined) { for (let k = 0; k < i; k++) lo += w * DP[k]; w *= DP[i]; } }
      const fin = got.length === 5, go = i => { if (fin) return; u = 1; let l = 0, v = 1; for (const c of got) { const k = NM.indexOf(c); for (let z = 0; z < k; z++) l += v * DP[z]; v *= DP[k]; } let a = l; for (let z = 0; z < i; z++) a += v * DP[z]; if (X >= a && X < a + v * DP[i]) { got += NM[i]; ms = 0; if (got.length === 5) okn++; } else ms = 1; draw(); }; view.replaceChildren(h('p', { style: 'margin:0 0 6px;font-weight:700' }, t('todoita', { x: X.toFixed(5) })), g, h('div', { class: 'row' }, ...[0, 1, 2].map(i => btn(NM[i], () => go(i))), btn(t('tsugi'), () => { q = (q + 1) % QS.length; got = ''; ms = 0; u = 1; draw(); })), h('div', { class: 'read' }, rd(t('yonda'), got || '…', fin ? 'ok' : '')), msg(t(fin ? 's_fin' : ms ? 's_chigau' : 's_dore'))); view.dataset.v = [q, got, ms, okn].join(); if (!u) return; if (okn >= 1) api.done(0);
    }
    draw();
  });

  const TX = 'むかしむかしあるところにおじいさんとおばあさんがいましたおじいさんはやまへしばかりにおばあさんはかわへせんたくにいきましたおばあさんがかわでせんたくをしているとおおきなももがどんぶらこどんぶらことながれてきましたももからうまれたももたろうはおにがしまへいきましたいぬがきていいましたももたろうさんどこへいくのですかおにがしまへいきますきびだんごをひとつくださいおともしますさるがきていいましたももたろうさんどこへいくのですかおにがしまへいきますきびだんごをひとつくださいおともしますきじがきていいましたももたろうさんどこへいくのですか';
  add('armodel', (el, t, api) => {
    let m = 0, u = 0; const view = h('div'), se = {}, U = [...new Set(TX)].length, cost = k => { if (k === 0) return Array.from(TX, () => Math.log2(U)); const C = {}, seen = {}; return Array.from(TX, (c, i) => { let p = 1 / U; for (let q = 1; q <= k; q++) { const h0 = q + ':' + TX.slice(Math.max(0, i - q + 1), i), o = C[h0]; if (o) { const n = o.n, d = Object.keys(o.c).length; p = ((o.c[c] || 0) + d * p) / (n + d); } } for (let q = 1; q <= k; q++) { const h0 = q + ':' + TX.slice(Math.max(0, i - q + 1), i), o = C[h0] = C[h0] || { n: 0, c: {} }; o.n++; o.c[c] = (o.c[c] || 0) + 1; } return -Math.log2(p); }); }; const D = [0, 1, 2, 3].map(cost), T = D.map(d => d.reduce((a, b) => a + b, 0));
    el.append(pick([['0', t('m0')], ['1', t('m1')], ['2', t('m2')], ['3', t('m3')]], '0', v => { m = +v; u = 1; draw(); }).el, view);
    function draw() {
      const d = D[m], N = 24, W = 460 / N, R = Math.ceil(TX.length / N), g = svg(480, R * 27 + 8, { 'data-fit': 1, 'aria-label': t('aria') }); [...TX].forEach((c, i) => { const x = 10 + i % N * W, y = 4 + Math.floor(i / N) * 27, v = Math.min(1, d[i] / 8); g.append(s('rect', { x, y, width: W - 1.5, height: 24, rx: 3, class: 'fa', opacity: (.05 + .75 * v ** 1.4).toFixed(2) }), txt(x + W / 2 - .7, y + 17, c, 'm s')); }); se[m] = 1; const b = Math.ceil(T[m]) + 1; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('goukei'), t('bit', { n: b.toLocaleString('en-US') })), rd(t('hito'), t('bit', { n: (T[m] / TX.length).toFixed(2) })), rd(t('kurabe'), Math.round(b / T[0] * 100) + '%', m ? 'ok' : '')), msg(t('s_' + m))); view.dataset.v = [m, b, (T[m] / TX.length).toFixed(2), U, TX.length].join(); if (!u) return; if (T[m] === Math.min(...T)) api.done(0); if (Object.keys(se).length === 4) api.done(1);
    }
    draw();
  });
})();
