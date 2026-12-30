/* 技術の紹介「海の底の光：外国の動画が、すぐ見られるわけ」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), nf = n => n.toLocaleString('en-US');

  add('trapray', (el, t, api) => {
    let a = 30, m = 0; const N1 = 1.45, N2 = [1, 1.33, 1.44], view = h('div'), R = Math.PI / 180; el.append(row(t('m'), pick([0, 1, 2].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), slider(t('a'), 1, 60, 1, a, v => t('deg', { n: v }), v => { a = +v; draw(1); }).el, view);
    function draw(u) {
      const lim = 90 - Math.asin(N2[m] / N1) / R, ok = a <= lim, g = svg(480, 200, { 'aria-label': t('aria') }), T = 60, B = 140; g.append(s('rect', { x: 0, y: 0, width: 480, height: 200, rx: 8, style: `fill:${m === 1 ? 'color-mix(in srgb,var(--blue) 18%,var(--card))' : m === 2 ? 'var(--soft)' : 'none'};stroke:var(--rule)` }), s('rect', { x: 0, y: T, width: 480, height: B - T, style: 'fill:color-mix(in srgb,var(--blue) 38%,var(--card))' }));
      let x = 0, y = 100, d = -1, I = 1; const k = Math.tan(a * R), out = Math.asin(Math.min(1, N1 * Math.cos(a * R) / N2[m])); while (x < 480 && I > .02) { const Y = d < 0 ? T : B, X = x + Math.abs(Y - y) / k, e = Math.min(480, X), ye = X > 480 ? y + d * (480 - x) * k : Y, f = line(x, y, e, ye, 'ln lna'); f.style.cssText = `stroke-width:${1 + 4 * I};opacity:${.25 + .75 * I}`; g.append(f); if (X < 480 && !ok) { const L = 90, o = line(X, Y, X + L * Math.sin(out), Y + d * L * Math.cos(out), 'ln lna'); o.style.cssText = `stroke-width:${1 + 3 * I};opacity:${.15 + .6 * I};stroke-dasharray:6 5`; g.append(o); I *= .3; } x = e; y = ye; d = -d; }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('lim'), t('deg', { n: lim.toFixed(0) })), rd(t('hit'), t('deg', { n: a }), ok ? 'ok' : 'ng')), msg(t(!ok ? 's1' : m === 2 ? 's2' : 's0'))); if (!u) return; if (!ok && m === 0) api.done(0); if (ok && m === 2) api.done(1);
    }
    draw();
  });

  add('ampspan', (el, t, api) => {
    let r = 1, gl = 1, d = 40, far = {}; const view = h('div'), KM = [500, 9000], LS = [20, .17], snr = (tot, d, l) => 53 - l * d - 10 * Math.log10(Math.ceil(tot / d));
    el.append(row(t('r'), pick([0, 1].map(i => [i, t('r' + i)]), r, v => { r = +v; draw(1); }).el), row(t('g'), pick([0, 1].map(i => [i, t('g' + i)]), gl, v => { gl = +v; draw(1); }).el), slider(t('d'), 20, 250, 10, d, v => t('km', { n: v }), v => { d = +v; draw(1); }).el, view);
    function draw(u) {
      const l = LS[gl], n = Math.ceil(KM[r] / d) - 1, dead = l * d > 45, q = snr(KM[r], d, l), ok = !dead && q >= 15, best = ok && (n === 0 || snr(KM[r], d + 10, l) < 15 || l * (d + 10) > 45), len = Math.min(1000, KM[r]), g = svg(480, 230, { 'aria-label': t('aria') }), X = k => 40 + k / len * 432, Y = v => 14 + Math.min(60, -v) / 60 * 170;
      [0, -10, -20, -30, -40, -50, -60].forEach(v => g.append(line(40, Y(v), 472, Y(v), v ? 'lns' : 'ln'), txt(35, Y(v) + 5, String(v).replace('-', '−'), 'e s mono'))); [0, .25, .5, .75, 1].forEach(f => g.append(txt(X(len * f), 204, len * f, (f === 1 ? 'e' : 'm') + ' s mono'))); g.append(txt(472, 224, t('ax'), 'e s'));
      let D = 'M' + X(0) + ' ' + Y(0); for (let k = 0; k < len; k += d) { const e = Math.min(len, k + d), v = -l * (e - k); if (-v > 60) { D += `L${X(k + 60 / l)} ${Y(-60)}`; break; } D += `L${X(e)} ${Y(v)}`; if (e < len) { D += `L${X(e)} ${Y(0)}`; g.append(s('circle', { cx: X(e), cy: Y(0), r: 4.5, class: 'fg' })); } if (dead) break; } const p = path(D, 'ln lna'); p.style.cssText = 'fill:none;stroke-width:2.6'; g.append(p);
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('n'), t('ko', { n: nf(n) })), rd(t('snr'), dead ? t('none') : t('db', { n: q.toFixed(1) }), ok ? 'ok' : 'ng')), msg(t(dead ? 's0' : !ok ? 's1' : best ? 's3' : 's2'))); if (!u) return; if (r === 1 && best) { far.d = d; api.done(0); } if (r === 0 && ok && d > (far.d || 110)) api.done(1);
    }
    draw();
  });

  add('qamnoise', (el, t, api) => {
    let m = 4, d = 9000, seed = 1; const view = h('div'), erfc = x => { const u = 1 / (1 + .5 * Math.abs(x)); return u * Math.exp(-x * x - 1.26551223 + u * (1.00002368 + u * (.37409196 + u * (.09678418 + u * (-.18628806 + u * (.27886807 + u * (-1.13520398 + u * (1.48851587 + u * (-.82215223 + u * .17087277))))))))); }, Qf = x => erfc(x / Math.SQRT2) / 2;
    el.append(row(t('m'), pick([4, 16, 64].map(i => [i, t('mk', { n: i })]), m, v => { m = +v; draw(1); }).el), slider(t('d'), 500, 12000, 500, d, v => t('km', { n: nf(+v) }), v => { d = +v; draw(1); }).el, h('div', { class: 'row' }, btn(t('again'), () => { seed++; draw(1); }, 'sm')), view);
    function draw(u) {
      const L = Math.sqrt(m), S = 10 ** ((25.5 - 10 * Math.log10(d / 1000)) / 10), a = Math.sqrt(1.5 / (m - 1)), sg = Math.sqrt(1 / S / 2), e1 = 2 * (1 - 1 / L) * Qf(a / sg), ser = 1 - (1 - e1) ** 2, g = svg(480, 340, { 'aria-label': t('aria') }), X = v => 240 + v * 118, Y = v => 170 - v * 118, r = rng(seed * 7 + 1), G = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), lv = i => (2 * i - L + 1) * a, lim = L * a;
      for (let i = 0; i <= L; i++) { const v = (i - L / 2) * 2 * a; g.append(line(X(v), Y(-lim), X(v), Y(lim), i === L / 2 ? 'ln' : 'lns'), line(X(-lim), Y(v), X(lim), Y(v), i === L / 2 ? 'ln' : 'lns')); }
      for (let k = 0; k < 500; k++) { const i = Math.floor(r() * L), j = Math.floor(r() * L), x = lv(i) + G() * sg, y = lv(j) + G() * sg, z = v => Math.max(0, Math.min(L - 1, Math.round((v / a + L - 1) / 2))), bad = z(x) !== i || z(y) !== j; if (Math.abs(y) < 1.4 && Math.abs(x) < 1.95) g.append(s('circle', { cx: X(x).toFixed(1), cy: Y(y).toFixed(1), r: 2.3, style: `fill:var(${bad ? '--ng' : '--blue'});opacity:.8` })); }
      for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) { const x = X(lv(i)), y = Y(lv(j)); g.append(line(x - 5, y, x + 5, y, 'ln lna'), line(x, y - 5, x, y + 5, 'ln lna')); }
      const p = ser * 100; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('bit'), t('bi', { n: Math.log2(m) })), rd(t('er'), p < .01 ? t('lt') : p.toFixed(p < 1 ? 2 : 1) + '%', p > 3 ? 'ng' : 'ok')), msg(t(p > 3 ? 's2' : p > .05 ? 's1' : 's0'))); if (!u) return; if (d === 9000 && m === 16) api.done(0); if (m === 64 && p <= 3) api.done(1);
    }
    draw();
  });
})();
