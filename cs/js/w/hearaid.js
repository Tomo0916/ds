/* 技術の紹介「補聴器：大きくするだけでは、聞こえない」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const tick = (l, on, f) => h('label', { class: 'row', style: 'gap:10px;align-items:center;cursor:pointer' }, h('input', { type: 'checkbox', ...(on ? { checked: '' } : {}), onchange: e => f(e.target.checked) }), l);

  add('audiofit', (el, t, api) => {
    const F = [250, 500, '1000', '2000', '4000', '8000'], TH = [30, 36, 46, 60, 70, 76], U = 102, N = [62, 60, 55, 50, 46, 42], OF = [-18, 0, 20]; let m = 0, g = 10, r = 10; const tried = new Set(), view = h('div'), gs = slider(t('g'), 0, 60, 5, g, v => t('db', { n: v }), v => { g = +v; tried.add(g); draw(1); }), rs = slider(t('r'), 10, 40, 2, r, v => +v === 10 ? t('r1') : t('rn', { n: (v / 10).toFixed(1) }), v => { r = +v; draw(1); });
    el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), gs.el, rs.el, view);
    function draw(u) {
      gs.el.style.display = m ? 'none' : ''; rs.el.style.display = m ? '' : 'none'; const q = svg(480, 280, { 'aria-label': t('aria') }), X = i => 84 + i * 70, Y = v => 240 - v / 125 * 216; [0, 40, 80, 120].forEach(v => q.append(line(44, Y(v), 474, Y(v), 'lns'), txt(38, Y(v) + 5, v, 'e s mono')));
      const top = path('M' + F.map((_, i) => X(i) + ' ' + Y(U)).join('L') + 'L' + F.map((_, i) => X(5 - i) + ' ' + Y(TH[5 - i])).join('L') + 'Z', ''); top.style.cssText = 'fill:var(--ok);opacity:.25;stroke:var(--ok)'; q.append(top); let n = 0, lo = 0, hi = 0;
      F.forEach((f, i) => { const c = N[i] + 1, mid = Math.min((TH[i] + U) / 2, Math.max(c, TH[i] + 14)); q.append(txt(X(i), 258, f, 'm s mono')); OF.forEach((o, k) => { const v = N[i] + o, w = m ? (r === 10 ? v + Math.max(0, (TH[i] + U) / 2 - c - 4) : (TH[i] + U) / 2 + (v - c) / (r / 10)) : v + g, a = w < TH[i], b = w > U; a ? lo++ : b ? hi++ : n++; q.append(s('circle', { cx: X(i) + (k - 1) * 13, cy: Y(Math.min(124, w)), r: 4 + k * 1.8, class: a ? 'fk' : b ? 'fr' : 'fb' })); }); }); q.append(txt(44, 14, t('yax'), 's'), txt(474, 277, t('xax'), 'e s'));
      const leg = h('p', { class: 'lbl' }, ...[0, 1, 2].map(k => h('span', { style: 'margin-right:14px' }, h('i', { style: `display:inline-block;width:${8 + k * 3.6}px;height:${8 + k * 3.6}px;border-radius:50%;background:var(--blue);margin-right:5px;vertical-align:middle` }), t('l' + k)))), w = n === 18 ? r >= 30 ? 's4' : 's3' : m ? 's2' : hi ? 's1' : 's0';
      view.replaceChildren(q, leg, h('div', { class: 'read' }, rd(t('in'), t('ko', { n }), n === 18 ? 'ok' : ''), rd(t('lo'), t('kk', { n: lo })), rd(t('hi'), t('kk', { n: hi }), hi ? 'ng' : '')), msg(t(w), w === 's3' ? 'ok' : '')); if (!u) return; if (!m && tried.size >= 4) api.done(0); if (m && n === 18) api.done(1);
    }
    draw();
  });

  add('delaycomb', (el, t, api) => {
    let w = 4, o = 1; const view = h('div'); el.append(slider(t('w'), 1, 50, 1, w, v => t('ms', { n: v }), v => { w = +v; draw(1); }).el, row(t('o'), pick([1, 0].map(i => [i, t('o' + i)]), o, v => { o = +v; draw(1); }).el), view);
    function draw(u) {
      const a = o ? 1 : .12, g = svg(480, 200, { 'aria-label': t('aria') }), X = f => 20 + f / 2000 * 440, Y = v => 160 - v / 2 * 136; [0, 1, 2].forEach(v => g.append(line(20, Y(v), 460, Y(v), v ? 'lns' : 'ln'))); [0, 500, 1000, 1500, 2000].forEach(f => g.append(txt(X(f), 178, f, (f === 2000 ? 'e' : 'm') + ' s mono'))); g.append(txt(460, 196, t('xax'), 'e s'));
      let d = ''; const st = Math.min(4, 1000 / w / 16); for (let f = 0; f <= 2000; f += st) { const p = 2 * Math.PI * f * w / 1000; d += (d ? 'L' : 'M') + X(f).toFixed(1) + ' ' + Y(Math.hypot(1 + a * Math.cos(p), a * Math.sin(p))).toFixed(1); } const p = path(d, 'ln lna'); p.style.cssText = `fill:none;stroke-width:${w > 20 ? 1.2 : 2.4}`; g.append(p);
      const c = !o && w <= 20 ? 's4' : w <= 5 ? 's0' : w <= 12 ? 's1' : w <= 30 ? 's2' : 's3'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('fine'), t('hz', { n: Math.round(1000 / w) })), rd(t('delay'), t('ms', { n: w }), w <= 12 ? 'ok' : w > 30 ? 'ng' : '')), msg(t(c))); if (!u) return; if (1000 / w <= 50) api.done(0); if (w <= 8 && 1000 / w < 150) api.done(1);
    }
    draw();
  });

  add('howlloop', (el, t, api) => {
    let g = 25, l = 1, c = false; const LK = [30, 40, 50], view = h('div'); el.append(slider(t('g'), 10, 60, 1, g, v => t('db', { n: v }), v => { g = +v; draw(1); }).el, row(t('l'), pick([0, 1, 2].map(i => [i, t('l' + i)]), l, v => { l = +v; draw(1); }).el), tick(t('c'), c, v => { c = v; draw(1); }), view);
    function draw(u) {
      const o = 10 ** ((g - LK[l] - (c ? 12 : 0)) / 20), A = [1]; for (let i = 0; i < 14; i++) A.push(Math.min(100, A[i] * o)); const q = svg(480, 200, { 'aria-label': t('aria') }), H = v => Math.max(2, (Math.log10(Math.max(.01, v)) + 2) / 4 * 150); q.append(line(16, 170, 464, 170, 'ln'), line(16, 170 - H(1), 464, 170 - H(1), 'lns dash')); A.forEach((v, i) => q.append(s('rect', { x: 18 + i * 30, y: 170 - H(v), width: 22, height: H(v), rx: 3, class: o > 1 && i ? 'fr' : i ? 'fb' : 'fa' }), txt(29 + i * 30, 186, i, 'm s mono'))); q.append(txt(464, 199, t('xax'), 'e s'));
      const w = o >= 1 ? 's2' : c && g >= 40 ? 's3' : o > .7 ? 's1' : 's0'; view.replaceChildren(q, h('div', { class: 'read' }, rd(t('loop'), t('bai', { n: o < .1 ? o.toFixed(3) : o.toFixed(2) }), o >= 1 ? 'ng' : 'ok')), msg(t(w), w === 's2' ? 'ng' : '')); if (!u) return; if (o > 1) api.done(0); if (g >= 45 && o < 1) api.done(1);
    }
    draw();
  });

  add('twomic', (el, t, api) => {
    const T = 35, AN = [180, 125, 90]; let d = 60, n = 0; const ok = new Set(), view = h('div'); el.append(slider(t('d'), 0, 60, 1, d, v => t('us', { n: v }), v => { d = +v; draw(1); }).el, row(t('n'), pick([0, 1, 2].map(i => [i, t('n' + i)]), n, v => { n = +v; draw(1); }).el), view);
    const R = a => Math.abs(d + T * Math.cos(a * Math.PI / 180)) / (d + T);
    function draw(u) {
      const g = svg(480, 290, { 'aria-label': t('aria') }), C = [240, 152], L = 118, P = (a, r) => [C[0] + Math.sin(a * Math.PI / 180) * r * L, C[1] - Math.cos(a * Math.PI / 180) * r * L]; [1, .5].forEach(r => g.append(s('circle', { cx: C[0], cy: C[1], r: L * r, style: 'fill:none;stroke:var(--rule)' }))); const p = path(Array.from({ length: 181 }, (_, i) => (i ? 'L' : 'M') + P(i * 2, R(i * 2)).map(v => v.toFixed(1)).join(' ')).join('') + 'Z', ''); p.style.cssText = 'fill:color-mix(in srgb,var(--acc) 25%,transparent);stroke:var(--acc);stroke-width:3'; g.append(p);
      g.append(s('rect', { x: C[0] - 7, y: C[1] - 15, width: 14, height: 30, rx: 7, class: 'fb' }), txt(C[0], 20, t('front'), 'm s b')); [AN[n], ...(AN[n] === 180 ? [] : [])].forEach(a => { const [x, y] = P(a, 1.02); g.append(line(C[0], C[1], x, y, 'lnr dash'), s('circle', { cx: x, cy: y, r: 10, class: 'fr' })); });
      const r = R(AN[n]), db = r < 1e-3 ? 99 : -20 * Math.log10(r), w = db >= 20 ? 's2' : db >= 10 ? 's1' : 's0'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('cut'), db > 60 ? t('none') : t('db', { n: Math.round(db) }), db >= 20 ? 'ok' : '')), msg(t(w), w === 's2' ? 'ok' : '')); if (!u || db < 20) return; ok.add(n); if (n === 0) api.done(0); if (ok.has(1) && ok.has(2)) api.done(1);
    }
    draw();
  });
})();
