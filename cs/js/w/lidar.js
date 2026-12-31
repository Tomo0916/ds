/* 技術の紹介「森の下の地面を、光で見る：レーザー測量」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  /* 地面：ゆるい斜面に、低い四角い土台（遺跡）と溝 */
  const gd = x => 6 + x * .05 + 2.2 * Math.sin(x / 26) + (x > 44 && x < 60 ? 2.6 : 0) - (x > 78 && x < 82 ? 1.8 : 0);

  add('ldtof', (el, t, api) => {
    let H = 600, k = 0; const view = h('div'); el.append(slider(t('takasa'), 200, 1500, 50, H, x => t('m', { n: (+x).toLocaleString() }), x => { H = +x; draw(1); }).el, h('div', { class: 'row' }, pick([[0, t('jimen')], [1, t('yane')], [2, t('ki')]], 0, x => { k = +x; draw(1); }).el), view);
    function draw(u) {
      const up = [0, 9, 14][k], d1 = H - up, ns = d1 * 2 / .299792458, g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(path('M130 26l34 -6 12 6 -12 6z', 'fk'), line(20, 180, 460, 180, 'ln'), s('rect', { x: 230, y: 142, width: 60, height: 38, class: 'bxs' }), path('M340 180v-30', 'ln', { 'stroke-width': 5 }), s('circle', { cx: 340, cy: 126, r: 30, class: 'fg', style: 'opacity:.6' })); const tx = [150, 255, 340][k], ty = [180, 142, 110][k]; g.append(line(156, 32, tx, ty, 'lnr', { 'stroke-width': 2.5 }), s('circle', { cx: tx, cy: ty, r: 5, class: 'fr' })); if (k === 2) g.append(line(340, 150, 340, 180, 'lnr dash'), s('circle', { cx: 340, cy: 180, r: 5, class: 'fr' }), txt(352, 176, t('ni'), 's'), txt(376, 112, t('iti'), 's')); g.append(txt(20, 204, t('zu'), 's')); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaeru'), t('us', { n: (ns / 1000).toFixed(3) })), ...(k === 2 ? [rd(t('futatu'), t('us', { n: (H * 2 / .299792458 / 1000).toFixed(3) }))] : []), rd(t('kyori'), t('m', { n: d1.toLocaleString() })), rd(t('hyoko'), t('m', { n: up }))), msg(t('s_' + k))); view.dataset.v = [H, k, ns.toFixed(1)].join(); if (!u) return; if (k === 2) api.done(0); if (H >= 1400) api.done(1);
    }
    draw();
  });

  const R0 = rng(12), CR = [...Array(26)].map((_, i) => [3 + i * 4.6 + (R0() - .5) * 2.4, 9 + R0() * 6, 2.6 + R0() * 1.6]);
  const hit = (x, r, leaf) => { let y = gd(x) + (r() - .5) * .25, top = null; for (const [c, z, w] of CR) if (Math.abs(x - c) < w) { const cy = gd(c) + z, th = Math.sqrt(1 - ((x - c) / w) ** 2) * 3.6; if (r() < leaf) { const q = cy + th * (1 - 1.9 * r() * r()); top = Math.max(top ?? 0, q); } } return top === null ? [y, 1] : [top, 0]; };
  add('ldwood', (el, t, api) => {
    let n = 150, lf = 85, only = 0; const view = h('div'); el.append(slider(t('kazu'), 50, 3000, 50, n, x => t('hon', { n: (+x).toLocaleString() }), x => { n = +x; draw(1); }).el, slider(t('ha'), 40, 98, 1, lf, x => x + '%', x => { lf = +x; draw(1); }).el, h('div', { class: 'row' }, pick([[0, t('zenbu')], [1, t('hikui')]], 0, x => { only = +x; draw(1); }).el), view);
    function draw(u) {
      const r = rng(4), P = [...Array(n)].map(() => { const x = r() * 120; return [x, ...hit(x, r, lf / 100)]; }), g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 10 + x * 3.84, Y = y => 200 - y * 6.1; const lowest = {}; P.forEach(p => { const b = Math.floor(p[0] / 2); if (!lowest[b] || p[1] < lowest[b][1]) lowest[b] = p; }); const L = Object.values(lowest).sort((a, b) => a[0] - b[0]); const gN = P.filter(p => p[2]).length; if (!only) P.forEach(p => g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: n > 1000 ? 1.4 : 2, class: 'fb' }))); else { g.append(path(L.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(''), 'lna', { 'stroke-width': 2, fill: 'none' })); L.forEach(p => g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 2.6, class: 'fa' }))); }
      const er = L.filter(p => !p[2]).length, C = L.length / 60, good = er <= 3 && C > .95; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('todoi'), t('hon', { n: gN.toLocaleString() }) + ' / ' + Math.round(gN / n * 100) + '%'), ...(only ? [rd(t('ki2'), t('kasho', { n: er }), er > 3 ? 'bad' : 'ok')] : [])), msg(t(!only ? 's_zenbu' : good ? 's_mieta' : 's_mada'))); view.dataset.v = [n, lf, only, gN, er, good].join(); if (!u) return; if (only && good) api.done(0); if (only && good && lf >= 90) api.done(1);
    }
    draw();
  });

  add('ldcloth', (el, t, api) => {
    /* 逆さにした点群に、布をかぶせる。布は1mごとの点、となりと引き合う */
    let kt = 8, st = 0; const view = h('div'); const r = rng(6), P = [...Array(1400)].map(() => { const x = r() * 120; return [x, ...hit(x, r, .85)]; }); P.push(...[...Array(60)].map(() => { const x = 100 + r() * 12; return [x, gd(106) + 7 + r() * .3, 0]; })); const Q = P.filter(p => !(p[0] > 100 && p[0] < 112 && p[1] < gd(106) + 6.7)); const N = 121, low = Array(N).fill(99); Q.forEach(p => { const i = Math.round(p[0]); for (const j of [i, i + 1, i - 1]) if (j >= 0 && j < N) low[j] = Math.min(low[j], p[1]); });
    el.append(slider(t('katasa'), 1, 10, 1, kt, x => String(x), x => { kt = +x; st = 0; draw(1); }).el, h('div', { class: 'row' }, btn(t('otosu'), () => { st = 1; draw(1); }, 'pri')), view);
    const cloth = () => { let y = Array(N).fill(0), fix = Array(N).fill(false); const G = 1.7 * .6 ** (kt - 1), IT = Math.min(1500, Math.ceil(45 / G)); for (let it = 0; it < IT; it++) { y = y.map((v, i) => { if (fix[i]) return v; const w = v + G; if (w >= low[i]) { fix[i] = true; return low[i]; } return w; }); for (let k = 0; k < 2; k++) for (let i = 0; i < N - 1; i++) { const d = y[i + 1] - y[i]; if (!fix[i] && !fix[i + 1]) { y[i] += d / 2; y[i + 1] -= d / 2; } else if (!fix[i]) y[i] += d / 2; else if (!fix[i + 1]) y[i + 1] -= d / 2; } } return y; };
    function draw(u) {
      const g = svg(480, 224, { 'data-fit': 1, 'aria-label': t('aria') }), X = x => 10 + x * 3.84, Y = y => 14 + y * 6.1; const c = st ? cloth() : Array(N).fill(0); let wr = 0, mi = 0; Q.forEach(p => { const i = Math.max(0, Math.min(N - 2, Math.floor(p[0]))), y = c[i] + (c[i + 1] - c[i]) * (p[0] - i), is = Math.abs(p[1] - y) < .6; if (st && is !== !!p[2]) is ? wr++ : mi++; g.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 1.7, class: st && is ? 'fa' : 'fb', style: st && !is ? 'opacity:.45' : '' })); }); g.append(path(c.map((y, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(y).toFixed(1)).join(''), 'lnr', { 'stroke-width': 3, fill: 'none' })); const gr = Q.filter(p => p[2]).length, a1 = st ? wr / Math.max(1, gr - mi + wr) * 100 : 0, a2 = st ? mi / gr * 100 : 0, good = st && a1 < 18 && a2 < 18; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('iremati'), st ? Math.round(a1) + '%' : '—', !st ? '' : a1 < 18 ? 'ok' : 'bad'), rd(t('nogasi'), st ? Math.round(a2) + '%' : '—', !st ? '' : a2 < 18 ? 'ok' : 'bad')), msg(t(!st ? 's_mae' : good ? 's_yoi' : a1 > a2 ? 's_yawa' : 's_kata'))); view.dataset.v = [kt, st, a1.toFixed(1), a2.toFixed(1)].join(); if (!u || !st) return; api.done(good ? 0 : 1);
    }
    draw();
  });
})();
