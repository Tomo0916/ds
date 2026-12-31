/* 技術の紹介「30秒で変わる、6けたの数字」 */
(() => {
  const { add, h, s, svg, txt, line, path, arrow, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const rol = (x, n) => (x << n | x >>> 32 - n) >>> 0;
  function sha1(b) { const L = b.length, m = b.concat([0x80]); while (m.length % 64 !== 56) m.push(0); for (let i = 7; i >= 0; i--) m.push(Math.floor(L * 8 / 2 ** (8 * i)) & 255); let H = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0]; for (let o = 0; o < m.length; o += 64) { const w = []; for (let i = 0; i < 80; i++) w[i] = i < 16 ? (m[o + i * 4] << 24 | m[o + i * 4 + 1] << 16 | m[o + i * 4 + 2] << 8 | m[o + i * 4 + 3]) >>> 0 : rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1); let [a, c, d, e, f] = H; for (let i = 0; i < 80; i++) { const [k, q] = i < 20 ? [c & d | ~c & e, 0x5A827999] : i < 40 ? [c ^ d ^ e, 0x6ED9EBA1] : i < 60 ? [c & d | c & e | d & e, 0x8F1BBCDC] : [c ^ d ^ e, 0xCA62C1D6]; const t = (rol(a, 5) + (k >>> 0) + f + q + w[i]) >>> 0; f = e; e = d; d = rol(c, 30); c = a; a = t; } H = [H[0] + a, H[1] + c, H[2] + d, H[3] + e, H[4] + f].map(x => x >>> 0); } return H.flatMap(x => [x >>> 24, x >>> 16 & 255, x >>> 8 & 255, x & 255]); }
  const by = x => [...x].map(c => c.charCodeAt(0)), hmac = (k, m) => { const K = k.concat(Array(64 - k.length).fill(0)); return sha1(K.map(x => x ^ 0x5c).concat(sha1(K.map(x => x ^ 0x36).concat(m)))); };
  const KEY = by('12345678901234567890'), mac = (c, k = KEY) => { const m = []; for (let i = 7; i >= 0; i--) m.push(Math.floor(c / 2 ** (8 * i)) & 255); return hmac(k, m); };
  const cut = H => { const o = H[19] & 15; return { o, v: ((H[o] & 127) * 2 ** 24) + (H[o + 1] << 16) + (H[o + 2] << 8) + H[o + 3] }; }, code = (c, k) => String(cut(mac(c, k)).v % 1e6).padStart(6, '0'), B = 59956680;

  add('otpclock', (el, t, api) => {
    let T = 10, dr = 0; const view = h('div'), seen = {}; el.append(slider(t('jikoku'), 0, 89, 1, T, x => t('byo', { n: x }), x => { T = +x; draw(1); }).el, slider(t('zure'), -60, 60, 5, 0, x => (x > 0 ? '+' : '') + t('byo', { n: x }), x => { dr = +x; draw(1); }).el, view);
    function draw(u) {
      const st = Math.floor(T / 30), ph = Math.floor((T + dr) / 30), x = v => 20 + (v + 60) / 210 * 440, g = svg(480, 172, { 'data-fit': 1, 'aria-label': t('aria') }); for (let k = -2; k < 5; k++) { const ok = Math.abs(k - st) <= 1; g.append(s('rect', { x: x(k * 30) + 1, y: 56, width: 60.9, height: 40, rx: 4, class: ok ? 'bxg' : 'bx' }), txt(x(k * 30 + 15), 81, code(B + k), 'm s mono' + (k === ph ? ' b' : ''))); } g.append(txt(x(T), 14, t('mise'), 'm s'), line(x(T), 20, x(T), 54, 'lnb', { 'stroke-width': 3 }), txt(x(T + dr), 146, t('sumaho'), 'm s'), line(x(T + dr), 98, x(T + dr), 130, 'lna', { 'stroke-width': 3 }), txt(20, 166, t('midori'), 's'));
      const a = code(B + ph), ok = Math.abs(ph - st) <= 1; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('sumaho'), a), rd(t('mise'), code(B + st)), rd(t('kekka'), t(ok ? 'ok' : 'ng'), ok ? 'ok' : 'bad')), msg(t(ok ? ph === st ? 's_onaji' : 's_tonari' : 's_ng'))); view.dataset.v = [T, dr, a, ok].join(); if (!u) return; seen[ph] = 1; if (ok && dr === 0 && st > 0) api.done(0); if (ok && ph !== st) api.done(1); if (!ok) api.done(2);
    }
    draw();
  });

  add('otpcut', (el, t, api) => {
    let c = B, k = 0, n = 0; const KS = ['12345678901234567890', '12345678901234567891'].map(by), view = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kagi')), pick([[0, t('k0')], [1, t('k1')]], 0, x => { k = +x; draw(); if (k) api.done(1); }).el), h('div', { class: 'row' }, btn(t('susumu'), () => { c++; n++; draw(); if (n >= 2) api.done(0); }, 'pri')), view);
    function draw() {
      const H = mac(c, KS[k]), { o, v } = cut(H), g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 16 + i % 10 * 45, Y = i => 26 + Math.floor(i / 10) * 44; H.forEach((b, i) => { const on = i >= o && i < o + 4; g.append(s('rect', { x: X(i), y: Y(i), width: 41, height: 26, rx: 4, class: i === 19 ? 'bxb' : on ? 'bxa' : 'bx' }), txt(X(i) + 20, Y(i) + 18, b.toString(16).padStart(2, '0'), 'm mono'), txt(X(i) + 20, Y(i) - 4, String(i), 'm s')); }); g.append(txt(16, 122, t('e1', { h: H[19].toString(16).padStart(2, '0'), l: (H[19] & 15).toString(16), o }), ''), txt(16, 146, t('e2', { a: o, b: o + 3 }), ''), txt(16, 170, t('e3', { v: v.toLocaleString('en-US') }), ''), txt(16, 198, t('e4', { c: String(v % 1e6).padStart(6, '0') }), 'b'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ban'), c.toLocaleString('en-US')), rd(t('kotae'), String(v % 1e6).padStart(6, '0'))), msg(t(k ? 's_k1' : 's_k0'))); view.dataset.v = [c, k, o, v].join();
    }
    draw();
  });

  add('otpfish', (el, t, api) => {
    const W = { p: ['p1', 'p2', 'p3'], o: ['p1', 'p2', 'o3', 'o4', 'o5', 'o6'], l: ['p1', 'p2', 'o3', 'o4', 'o5', 'l6'], k: ['k1', 'k2', 'k3'] }, AR = { p1: [0, 1], p2: [1, 2], p3: [2, 1], o3: [2, 0], o4: [1, 0], o5: [0, 1], o6: [1, 2], l6: [1, 2], k1: [1, 0], k2: [0, 0], k3: [0, 1] };
    let m = 'p', i = 0; const view = h('div'); el.append(h('div', { class: 'row' }, pick(['p', 'o', 'l', 'k'].map(x => [x, t('m_' + x)]), m, v => { m = v; i = 0; draw(); }).el), view);
    function draw() {
      const w = W[m], g = svg(480, 60 + 6 * 27, { 'data-fit': 1, 'aria-label': t('aria') }), X = [60, 240, 420]; ['anata', 'nise', 'honmono'].forEach((n, j) => g.append(s('rect', { x: X[j] - 56, y: 6, width: 112, height: 28, rx: 6, class: j === 1 ? 'bxr' : j === 2 ? 'bxg' : 'bx' }), txt(X[j], 25, t(n), 'm s b'), line(X[j], 34, X[j], 214, 'ln')));
      for (let q = 0; q < i; q++) { const [a, b] = AR[w[q]], y = 62 + q * 27, cl = q === i - 1 ? 'lna' : 'lnb'; if (a === b) { g.append(s('circle', { cx: X[a], cy: y, r: 6, class: 'fa' }), txt(X[a] + 14, y + 4, t('a_' + w[q]), 's')); continue; } const d = b > a ? 1 : -1; g.append(line(X[a], y, X[b], y, cl, { 'stroke-width': 2.5 }), path(`M${X[b]} ${y}l${-9 * d} -5v10z`, 'fk'), txt((Math.min(X[a], X[b]) + Math.max(X[a], X[b])) / 2, y - 5, t('a_' + w[q]), 'm s')); }
      const end = i === w.length; view.replaceChildren(g, h('div', { class: 'row' }, end ? btn(t('hajime'), () => { i = 0; draw(); }) : btn(t('tugi'), () => { i++; if (i === w.length && m !== 'l') api.done('pok'.indexOf(m)); draw(); }, 'pri')), h('div', { class: 'read' }, rd(t('kekka'), t(!end ? 'mada' : m === 'p' || m === 'o' ? 'yabu' : 'mamo'), end ? m === 'p' || m === 'o' ? 'bad' : 'ok' : '')), msg(t(i ? 's_' + w[i - 1] : 's_0'))); view.dataset.v = [m, i].join();
    }
    draw();
  });
})();
