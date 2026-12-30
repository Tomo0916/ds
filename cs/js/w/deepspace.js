/* 技術の紹介「探査機と話す」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), sm = x => h('p', { class: 'lbl', style: 'margin:.4em 0 0' }, x), two = x => Number(x.toPrecision(x >= 1000 ? 4 : 2)).toLocaleString('en');

  add('spacelink', (el, t, api) => {
    const D = [2e8, 8e8, 15e8, 45e8, 259e8], A = [34, 64, 70]; let k = 1, a = 1, seen = new Set(), v1 = 0; const view = h('div');
    el.append(row(t('p'), pick(D.map((_, i) => [i, t('p' + i)]), k, v => { k = +v; draw(1); }).el), row(t('a'), pick(A.map((n, i) => [i, t('me', { n })]), a, v => { a = +v; draw(1); }).el), view);
    const time = x => x < 90 ? t('s', { n: Math.round(x) }) : x < 5400 ? t('mi', { n: Math.round(x / 60) }) : t('h', { n: x < 36000 ? (x / 3600).toFixed(1) : Math.round(x / 3600) });
    function draw(u) {
      const P = (8e8 / D[k]) ** 2, B = 115200 * P * (A[a] / 64) ** 2, F = 5120000 / B, X = km => 40 + (Math.log10(km) - 8.1) / 2.4 * 410, Y = p => 40 + (1.3 - Math.log10(p)) / 4.6 * 130, g = svg(480, 206, { 'aria-label': t('aria') });
      let d = ''; for (let q = 8.1; q <= 10.5; q += .1) d += (d ? 'L' : 'M') + X(10 ** q).toFixed(1) + ' ' + Y((8e8 / 10 ** q) ** 2).toFixed(1); g.append(s('path', { d, style: 'fill:none;stroke:var(--blue);stroke-width:3' }), line(30, 178, 466, 178, 'ln')); D.forEach((x, i) => g.append(line(X(x), Y((8e8 / x) ** 2), X(x), 178, 'lns'), s('circle', { cx: X(x), cy: Y((8e8 / x) ** 2), r: i === k ? 9 : 5, class: i === k ? 'fa' : 'fb' }), txt(X(x), 197, t('p' + i).split('（')[0], (i === k ? 'm s b' : 'm s'))));
      const q = P >= 1 ? t('r1', { n: two(P) }) : t('r2', { n: two(1 / P) });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('l'), time(D[k] / 299792.458)), rd(t('r'), q), rd(t('b'), t('bit', { n: two(B) })), rd(t('f'), time(F), F > 3600 ? 'ng' : F < 120 ? 'ok' : '')), msg(t(k === 0 ? 'm0' : k === 1 ? 'm1' : k < 4 ? 'm2' : 'm3')));
      if (!u) return; if (a === 1) seen.add(k); if (seen.has(1) && seen.has(3) || (k === 3 && a === 1)) api.done(0); if (k === 4) { if (a === 0) v1 = 1; else if (a === 2 && v1) api.done(1); }
    }
    seen.add(1); draw();
  });

  /* 写真（輪のある惑星）を、雑音のある線で送る。たたみこみ符号は、長さ7・2倍（ボイジャーと同じ 171/133） */
  const W = 44, H = 26, pic = Array.from({ length: W * H }, (_, i) => { const x = i % W - 21.5, y = Math.floor(i / W) - 12.5, u = x * .95 + y * .32, v = -x * .32 + y * .95, ring = Math.hypot(u / 20, v / 5.2), ball = Math.hypot(x, y) < 8.6; return (ball && !(v > 1 && ring < 1 && ring > .8)) || (ring < 1 && ring > .72 && !(ball && v < 0)) ? 1 : 0; });
  const par = x => { let p = 0; while (x) { p ^= x & 1; x >>= 1; } return p; }, P1 = Array.from({ length: 128 }, (_, w) => par(w & 0o171) ? -1 : 1), P2 = Array.from({ length: 128 }, (_, w) => par(w & 0o133) ? -1 : 1);
  const send = (k, db) => {
    const R = rng(4242 + k), G = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R()), rate = [1, 1 / 3, 1 / 2][k], sg = Math.sqrt(1 / (2 * rate * 10 ** (db / 10))), ch = x => x + sg * G();
    if (k === 0) return pic.map(b => ch(b ? -1 : 1) < 0 ? 1 : 0); if (k === 1) return pic.map(b => [0, 0, 0].reduce(c => c + (ch(b ? -1 : 1) < 0), 0) > 1 ? 1 : 0);
    let st = 0, M = new Float64Array(64).fill(-1e9); M[0] = 0; const B = [], n = pic.length + 6; for (let i = 0; i < n; i++) { const w0 = (pic[i] || 0) << 6 | st; st = w0 >> 1; const r1 = ch(P1[w0]), r2 = ch(P2[w0]), N = new Float64Array(64).fill(-1e9), b = new Uint8Array(64); for (let q = 0; q < 64; q++) if (M[q] > -1e8) for (let x = 0; x < 2; x++) { const w = x << 6 | q, m = M[q] + P1[w] * r1 + P2[w] * r2; if (m > N[w >> 1]) { N[w >> 1] = m; b[w >> 1] = q; } } B.push(b); M = N; }
    const o = []; let q = 0; for (let i = n - 1; i >= 0; i--) { o.push(q >> 5); q = B[i][q]; } return o.reverse().slice(0, pic.length);
  };
  add('noisyphoto', (el, t, api) => {
    let k = 0, e = 5; const memo = {}, view = h('div'), get = (k, e) => memo[k + ',' + e] || (memo[k + ',' + e] = send(k, e - 2)), bad = r => r.filter((v, i) => v !== pic[i]).length; el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('k' + i)]), 0, v => { k = +v; draw(1); }).el), slider(t('e'), 0, 12, 1, e, v => t('bai', { n: (10 ** ((v - 2) / 10)).toFixed(1) }), v => { e = +v; draw(1); }).el, view); let seen = {};
    function draw(u) {
      const r = get(k, e), n = bad(r), n0 = bad(get(0, e)), C = 5, g = svg(480, 158, { 'aria-label': t('aria') }); g.append(txt(120, 15, t('a'), 'm s'), txt(360, 15, t('b'), 'm s')); [[pic, 10], [r, 250]].forEach(([p, x0]) => { g.append(s('rect', { x: x0, y: 24, width: W * C, height: H * C, style: 'fill:#0e1420' })); let d = '', w = ''; p.forEach((v, i) => { const c = `M${x0 + i % W * C} ${24 + Math.floor(i / W) * C}h${C}v${C}h-${C}z`; if (v) d += c; }); g.append(s('path', { d, style: 'fill:#f4d58d' })); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('w'), t('ko', { n, m: pic.length.toLocaleString('en') }), !n ? 'ok' : n > 40 ? 'ng' : '')), msg(t(!n0 ? 'm4' : k === 0 ? 'm0' : k === 1 ? 'm1' : n > n0 * .7 ? 'm3' : 'm2')));
      if (!u) return; seen[e] = (seen[e] || 0) | 1 << k; if ((seen[e] & 3) === 3 && n0) api.done(0); if (k === 2 && !n && n0) api.done(1);
    }
    draw();
  });

  add('roverdrive', (el, t, api) => {
    let p = 1, k = 0; const view = h('div'); el.append(row(t('p'), pick([[0, t('p0')], [1, t('p1')]], 1, v => { p = +v; draw(1); }).el), row(t('k'), pick([0, 1, 2].map(i => [i, t('k' + i)]), 0, v => { k = +v; draw(1); }).el), view);
    function draw(u) {
      const T = 8 * 3600, d = k === 0 ? 1 : 20, mv = 40, wait = k === 2 ? 0 : p ? 1200 : 3, think = k === 2 ? 50 * d : 300, one = mv * d + wait + think, m = Math.floor(T / one * d), S = [mv * d / one, think / one, wait / one], C = ['--ok', '--blue', '--sub'];
      view.replaceChildren(h('div', { role: 'img', 'aria-label': t('aria') }, h('div', { style: 'display:flex;height:34px;border-radius:8px;overflow:hidden;background:var(--soft);margin:10px 0 6px' }, ...S.map((v, i) => h('div', { style: `width:${v * 100}%;background:var(${C[i]})` }))), h('div', { style: 'display:flex;gap:18px;flex-wrap:wrap' }, ...S.map((v, i) => h('span', { style: 'font-size:14px' }, h('i', { style: `display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;background:var(${C[i]})` }), t('s' + i) + ' ' + t('pc', { n: Math.round(v * 100) }))))), h('div', { class: 'read' }, rd(t('d'), t('me', { n: m }), m > 300 ? 'ok' : m < 30 ? 'ng' : '')), msg(t(k === 2 ? 'm3' : k === 1 ? 'm2' : p ? 'm1' : 'm0')), sm(t('note')));
      if (!u) return; if (p && k === 0) api.done(0); if (p && m > 300) api.done(1);
    }
    draw();
  });
})();
