/* 技術の紹介「ICカード」：電気が届く時間、負荷変調、途中で離したときの書きかえ */
(() => {
  const { add, h, s, svg, txt, line, path, btn, pick, slider, rng, bits, anim } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v));

  add('tap', (el, t, api) => {
    let z = 8, v = 100, w = 0, pr = -1, id = 0; const view = h('div'), NEED = .2, K = 14, cx = 240, gy = 262;
    const calc = () => { const zz = w ? .5 : z, vv = w ? 60 : v, half = zz < 10 ? Math.sqrt(100 - zz * zz) : 0; return { zz, half, stay: half * 2 / vv + (w ? .2 : 0) }; }, reset = () => { clearInterval(id); pr = -1; draw(); };
    const sz = slider(t('z'), 0, 12, 1, z, n => t('cm', { n }), n => { z = n; reset(); }), sv = slider(t('v'), 20, 150, 10, v, n => t('kmh', { n }), n => { v = n; reset(); });
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([[0, t('p0')], [1, t('p1')]], 0, n => { w = n; [sz, sv].forEach(q => { q.el.style.opacity = n ? .35 : 1; q.el.querySelector('input').disabled = !!n; }); reset(); }).el), sz.el, sv.el, h('div', { class: 'row' }, btn(t('go'), () => { clearInterval(id); if (!anim()) { pr = 1; return end(); } pr = 0; id = setInterval(() => { if (!view.isConnected) return clearInterval(id); pr = Math.min(1, pr + .02); if (pr >= 1) { clearInterval(id); return end(); } draw(); }, 30); draw(); }, 'primary')), view);
    function end() { const q = calc(); if (!w && z === 8 && v === 100) api.done(0); if (w && q.stay >= NEED) api.done(1); draw(); }
    function draw() {
      const q = calc(), S = svg(480, 336, { 'aria-label': t('aria') }), y = gy - q.zz * K - 12, x0 = 42, x1 = 438, L = cx - q.half * K, R = cx + q.half * K; let x = x0;
      if (pr >= 0) { const p = pr; x = w ? p < .4 ? x0 + (cx - x0) * p / .4 : p < .6 ? cx : cx + (x1 - cx) * (p - .6) / .4 : x0 + (x1 - x0) * p; } const inn = q.half && x > L && x < R, done = pr >= 1, ok = q.stay >= NEED;
      S.append(path(`M${cx - 140},${gy} A140,140 0 0 1 ${cx + 140},${gy} Z`, '', { style: 'fill:var(--accsoft);stroke:var(--acc);stroke-width:2;stroke-dasharray:6 6' }), s('rect', { x: cx - 60, y: gy, width: 120, height: 26, rx: 6, style: 'fill:var(--ink)' }), s('text', { x: cx, y: gy + 18, class: 'm b s', style: 'fill:var(--card)' }, t('rd')), line(6, gy + 27, 474, gy + 27, 'ln'));
      S.append(line(x0, y, x1, y, 'ln dash')); if (q.half) { S.append(line(L, y, R, y, 'ln lna')); S.lastChild.style.strokeWidth = 6; }
      S.append(s('rect', { x: x - 38, y: y - 9, width: 76, height: 18, rx: 4, style: `fill:var(${inn ? '--acc' : '--card'});stroke:var(--line);stroke-width:2.5` }), txt(x, y - 18, t('card'), 'm s b'));
      const W = 390, M = .8, bx = 10, bar = (yy, val, c) => s('rect', { x: bx, y: yy, width: Math.min(1, val / M) * W, height: 9, rx: 3, style: `fill:var(${c})` }); S.append(bar(298, NEED, '--blue'), bar(316, q.stay, ok ? '--ok' : '--ng'), txt(bx + NEED / M * W + 8, 307, t('need'), 's'), txt(bx + Math.min(1, q.stay / M) * W + 8, 325, t('stay'), 's'));
      view.replaceChildren(h('div', { class: 'read' }, rd(t('stay'), t('sv', { n: q.stay.toFixed(2) }), ok ? 'ok' : 'ng'), rd(t('need'), t('sv', { n: NEED.toFixed(2) }))), S, h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(!done ? 's0' : !q.half ? 'out' : ok ? 'good' : 'short')));
    }
    draw();
  });

  add('loadmod', (el, t, api) => {
    let B = 0b10110100, D = 2, H = 2, c = 0, seen = false; const view = h('div'), r = rng(9), N0 = Array.from({ length: 40 }, () => (r() - .5) * 11), NO = Array.from({ length: 320 }, (_, k) => N0[k >> 3] + (r() - .5) * 3);
    const sw = bits(8, { value: B, on: v => { B = v; draw(); } });
    el.append(h('p', { class: 'lbl' }, t('send')), sw.el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('code')), pick([[0, t('c0')], [1, t('c1')]], 0, v => { c = v; draw(); }).el), slider(t('dist'), 0, 10, 1, D, n => t('lv', { n }), v => { D = v; draw(); }).el, slider(t('hand'), 0, 10, 1, H, n => t('lv', { n }), v => { H = v; draw(); }).el, view);
    function draw() {
      const m = 22 * Math.exp(-D / 3.2), bit = i => B >> (7 - i) & 1, lev = k => { const i = k / 40 | 0, f = k % 40 < 20; return c ? (bit(i) ? f : !f) ? 1 : -1 : bit(i) ? 1 : -1; }, Y = Array.from({ length: 320 }, (_, k) => m * lev(k) + H * 2.2 * Math.sin((k / 320 * .75 + .05) * 2 * Math.PI) + NO[k]), avg = (a, b) => { let q = 0; for (let k = a; k < b; k++) q += Y[k]; return q / (b - a); };
      const got = Array.from({ length: 8 }, (_, i) => c ? +(avg(i * 40, i * 40 + 20) > avg(i * 40 + 20, i * 40 + 40)) : +(avg(i * 40, i * 40 + 40) > 0)), er = got.filter((v, i) => v !== bit(i)).length, S = svg(480, 230, { 'aria-label': t('aria') }), X = k => 12 + k * 1.42;
      for (let i = 0; i < 8; i++) { if (got[i] !== bit(i)) S.append(s('rect', { x: X(i * 40), y: 10, width: 56.8, height: 176, style: 'fill:var(--ngbg)' })); S.append(txt(X(i * 40 + 20), 212, got[i], 'm l b mono ' + (got[i] === bit(i) ? 'g' : 'r'))); }
      for (let i = 0; i <= 8; i++) S.append(line(X(i * 40), 10, X(i * 40), 186, 'lns')); if (!c) S.append(line(12, 98, 466, 98, 'ln dash')); S.append(path('M' + Y.map((v, k) => `${X(k).toFixed(1)},${(98 - v).toFixed(1)}`).join('L'), 'ln lna'));
      if (!c && er && m > 4) { seen = true; api.done(0); } if (c && !er && H >= 6 && seen) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('err'), t('nb', { n: er }), er ? 'ng' : 'ok')), S, h('p', { class: 'lbl' }, t('got')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, t(c ? 's1' : 's0'), ' ', h('b', { class: er ? 'ng' : 'ok' }, t(!er ? 'good' : m < 4 ? 'far' : 'bad'))));
    }
    draw();
  });

  add('tear', (el, t, api) => {
    let w = 0, at = 2; const view = h('div'), OLD = [['yen', 1000], ['none'], ['none'], '41'], NEW = [['yen', 850], ['st'], ['tm'], '42'], val = v => Array.isArray(v) ? t(v[0], { n: v[1] }) : v, seen = new Set(), steps = () => w ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 5]; let sl; const box = h('div');
    const mk = () => { const n = steps().length; at = Math.min(at, n); sl = slider(t('at'), 0, n, 1, at, v => v === n ? t('s0') : t('sv', { n: v }), v => { at = v; draw(); }); box.replaceChildren(sl.el); };
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('way')), pick([[0, t('w0')], [1, t('w1')]], 0, v => { w = v; mk(); draw(); }).el), box, view); mk();
    function draw() {
      const q = steps(), did = q.slice(0, at), wr = did.filter(k => k < 4).length, sw = did.includes(4), rep = did.includes(5), full = w ? sw : wr === 4, card = i => w ? sw : i < wr, half = !w && wr > 0 && wr < 4, st = rep ? 'ok' : full ? 'lost' : half ? 'half' : 'back';
      if (half) api.done(0); if (w) { seen.add(at); if ([1, 2, 3, 4].every(k => seen.has(k))) api.done(1); } if (st === 'lost') api.done(2);
      const cell = (v, n) => h('td', { class: n ? 'b' : '', style: n ? 'background:var(--accsoft);font-weight:700' : '' }, val(v));
      view.replaceChildren(h('ol', { style: 'list-style:none;padding:0;margin:10px 0;display:grid;gap:4px' }, ...q.map((k, i) => h('li', { style: `padding:5px 12px;border-radius:8px;${i < at ? 'background:var(--okbg)' : 'background:var(--soft);color:var(--sub)'}` }, i < at ? '✓ ' : '– ', t('k' + k)))),
        h('div', { class: 'scroll' }, h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, ''), ...[0, 1, 2, 3].map(i => h('th', {}, t('c' + i))))), h('tbody', {}, h('tr', {}, h('th', {}, t('old')), ...OLD.map(v => cell(v))), ...(w ? [h('tr', {}, h('th', {}, t('draft')), ...NEW.map((v, i) => i < wr && !sw && at < 5 ? cell(v, 1) : h('td', {}, '–')))] : []), h('tr', { style: 'border-top:3px solid var(--line)' }, h('th', {}, t('card')), ...NEW.map((v, i) => card(i) ? cell(v, 1) : cell(OLD[i])))))),
        h('div', { class: 'read' }, rd(t('gate'), t(rep ? 'open' : 'shut'), rep ? 'ok' : 'ng')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5em' }, h('b', { class: st === 'half' ? 'ng' : 'ok' }, st === 'half' ? '✗ ' : ''), t(st)));
    }
    draw();
  });
})();
