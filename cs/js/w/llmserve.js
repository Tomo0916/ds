/* 技術の紹介「AIの返事は、なぜ少しずつ出る？」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m), fm = n => Math.round(n).toLocaleString('en-US');

  add('lskv', (el, t, api) => {
    let n = 3, memo = 0, u = 0; const P = 6, view = h('div'); el.append(h('div', { class: 'row' }, pick([['a', t('nashi')], ['b', t('ari')]], 'a', v => { memo = v === 'b' ? 1 : 0; u = 1; draw(); }).el), slider(t('nagasa'), 1, 14, 1, n, v => t('ji', { n: v }), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const T = P + 14, c = 15, g = svg(480, 15 * c + 50, { 'data-fit': 1, 'aria-label': t('aria') }); let tot = 0; for (let r = 0; r <= n; r++) { const L = P + r; for (let i = 0; i < L; i++) { const calc = !memo || r === 0 || i === L - 1; if (calc) tot++; g.append(s('rect', { x: 90 + i * (c + 3), y: 8 + r * c, width: c + 1, height: c - 3, rx: 2, class: calc ? 'fa' : 'fb', opacity: calc ? 1 : .35 })); } g.append(txt(82, 19 + r * c, r ? t('jime', { n: r }) : t('yomu'), 'e s')); } g.append(txt(90, 15 * c + 28, t('setsu1'), 's', { style: 'fill:var(--acc)' }), txt(90, 15 * c + 44, t('setsu2'), 's', { style: 'fill:var(--blue)' }));
      let nai = 0; for (let r = 0; r <= n; r++) nai += P + r; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('keisan'), t('kai', { n: tot })), rd(t('kurabe'), t('bai', { n: (nai / (P + n)).toFixed(1) }))), msg(t(memo ? 's_ari' : 's_nashi'))); view.dataset.v = [memo, n, tot, nai].join(); if (!u) return; if (memo && n >= 10) api.done(0); if (!memo && n === 14) api.done(1);
    }
    draw();
  });

  add('lsbus', (el, t, api) => {
    const R = rng(12), J = Array.from({ length: 14 }, (_, i) => ({ i, a: Math.floor(i * 1.6), n: R() < .3 ? 14 + Math.floor(R() * 8) : 3 + Math.floor(R() * 5) })); let m = 'a', u = 0; const seen = new Set(), view = h('div'); el.append(h('div', { class: 'row' }, pick([['a', t('hitori')], ['b', t('basu')], ['c', t('irekae')]], m, v => { m = v; u = 1; draw(); }).el), view); const S = 4;
    const plan = () => { const out = []; if (m === 'a') { let T = 0; J.forEach(j => { T = Math.max(T, j.a); out.push([0, T, j.n, j]); T += j.n; }); } else if (m === 'b') { let T = 0; for (let k = 0; k < J.length; k += S) { const g = J.slice(k, k + S); T = Math.max(T, ...g.map(j => j.a)); const e = Math.max(...g.map(j => j.n)); g.forEach((j, q) => out.push([q, T, j.n, j, e])); T += e; } } else { const fr = Array(S).fill(0); J.forEach(j => { let q = 0; fr.forEach((v, i) => { if (v < fr[q]) q = i; }); const T = Math.max(fr[q], j.a); out.push([q, T, j.n, j]); fr[q] = T + j.n; }); } return out; };
    function draw() {
      const L = plan(), end = Math.max(...L.map(l => l[1] + l[2])), wait = L.reduce((a, l) => a + l[1] - l[3].a, 0) / L.length, mx = 140, X = v => 8 + v / mx * 464, g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') }); for (let q = 0; q < S; q++) g.append(s('rect', { x: 8, y: 8 + q * 28, width: 464, height: 24, class: 'fs', opacity: .12 })); L.forEach(([q, T, n, j, e]) => { if (e) g.append(s('rect', { x: X(T), y: 8 + q * 28, width: X(e) - X(0), height: 24, class: 'fr', opacity: .28 })); g.append(s('rect', { x: X(T) + .5, y: 8 + q * 28, width: X(n) - X(0) - 1, height: 24, rx: 3, class: n > 9 ? 'fg' : 'fb' })); if (n > 2) g.append(txt(X(T + n / 2), 25 + q * 28, 'ABCDEFGHIJKLMN'[j.i], 'm s', { style: 'fill:#fff' })); }); g.append(txt(8, 136, t('jikan0'), 's'), txt(472, 136, t('jikan1'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('owari'), t('kizami', { n: end })), rd(t('machi'), t('kizami', { n: wait.toFixed(1) }))), msg(t('s_' + m))); view.dataset.v = [m, end, wait.toFixed(1)].join(); if (!u) return; seen.add(m); if (seen.size === 3 || (seen.size === 2 && m === 'c')) api.done(0);
    }
    draw();
  });

  add('lsguess', (el, t, api) => {
    let k = 1, p = 60, u = 0; const C = .05, view = h('div'), sp = (K, P) => { const e = P >= 1 ? K + 1 : (1 - P ** (K + 1)) / (1 - P); return [e, e / (1 + K * C)]; }; el.append(slider(t('ikutsu'), 0, 16, 1, k, v => t('ko', { n: v }), v => { k = +v; u = 1; draw(); }).el, slider(t('ataru'), 20, 95, 5, p, v => v + '%', v => { p = +v; u = 1; draw(); }).el, view);
    function draw() {
      const [e, v] = sp(k, p / 100), g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 40 + q * 26.5, mx = 7, Y = q => 158 - q / mx * 145; [1, 2, 4, 6].forEach(q => g.append(line(40, Y(q), 466, Y(q), q === 1 ? 'dash' : 'ln', q === 1 ? {} : { opacity: .25 }), txt(35, Y(q) + 4, t('bai', { n: q }), 'e s'))); let D = '', b = 0; for (let q = 0; q <= 16; q++) { const y = sp(q, p / 100)[1]; if (y > sp(b, p / 100)[1]) b = q; D += (q ? 'L' : 'M') + X(q) + ' ' + Y(y).toFixed(1); } g.append(path(D, 'lng', { style: 'fill:none;stroke-width:3' }), s('circle', { cx: X(k), cy: Y(v), r: 7, class: 'fa' }), txt(40, 178, t('x0'), 's'), txt(466, 178, t('x1'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('susumu'), t('ji', { n: e.toFixed(2) })), rd(t('hayasa'), t('bai', { n: v.toFixed(2) }), v >= 2 ? 'ok' : v < 1 ? 'bad' : '')), msg(t(k === 0 ? 's_nashi' : v < 1 ? 's_son' : k > b + 3 ? 's_ooi' : v >= 2 ? 's_hayai' : 's_mama'))); view.dataset.v = [k, p, e.toFixed(2), v.toFixed(2), b].join(); if (!u) return; if (v >= 2.5) api.done(0); if (v < 1) api.done(1);
    }
    draw();
  });
})();
