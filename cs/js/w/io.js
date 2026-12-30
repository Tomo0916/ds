/* 単元「入出力と割りこみ」 */
(() => {
  const { add, h, s, svg, txt, box, line, btn, pick, slider, rng } = window.CS;
  add('matrix', (el, t, api) => {
    let dio = false; const on = new Set(), view = h('div'), read = h('div', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' }); let ghosted = false;
    el.append(pick([[false, t('nod')], [true, t('dio')]], false, v => { dio = v; draw(true); }).el, view, read, msg);
    /* ダイオードがないと、押したキーは縦と横を両向きにつなぐ。つながった線のまとまりを求める */
    const detect = () => { if (dio) return new Set(on); const p = [0, 1, 2, 3, 4, 5, 6, 7, 8], f = x => p[x] === x ? x : f(p[x]); on.forEach(k => { p[f(k / 5 | 0)] = f(4 + k % 5); }); const o = new Set(); for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) if (f(r) === f(4 + c)) o.add(r * 5 + c); return o; };
    function draw(u) {
      const D = detect(), g = svg(560, 280, { 'aria-label': t('aria') }), X = c => 110 + c * 92, Y = r => 58 + r * 62;
      for (let r = 0; r < 4; r++) g.append(line(56, Y(r), 510, Y(r), 'ln'), txt(28, Y(r) + 5, t('row', { n: r + 1 }), 'm s')); for (let c = 0; c < 5; c++) g.append(line(X(c), 26, X(c), 268, 'ln lnb'), txt(X(c), 18, t('col', { n: c + 1 }), 'm s'));
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const k = r * 5 + c, a = on.has(k), gh = D.has(k) && !a, b = s('g', { role: 'button', tabindex: 0, 'aria-pressed': String(a), 'aria-label': t('key', { r: r + 1, c: c + 1 }), style: 'cursor:pointer', onclick: () => { if (a) on.delete(k); else on.add(k); draw(true); }, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (a) on.delete(k); else on.add(k); draw(true); } } }, box(X(c) - 21, Y(r) - 19, 42, 38, 'bx' + (a ? ' bxa' : gh ? ' bxr' : ''))); if (a || gh) b.append(txt(X(c), Y(r) + 6, a ? '●' : '?', 'm b' + (gh ? ' r' : ''))); g.append(b); }
      view.replaceChildren(g); const gh = [...D].filter(k => !on.has(k)).length; read.replaceChildren(h('span', {}, t('held') + ' ', h('b', {}, String(on.size)), ' ' + t('n')), h('span', {}, t('seen') + ' ', h('b', { class: gh ? 'ng' : '' }, String(D.size)), ' ' + t('n'))); msg.innerHTML = !on.size ? t.html('start') : gh ? `<b class="ng">${t.html('gh')}</b>` : t.html('ok');
      if (!u) return; if (gh && on.size === 3) { ghosted = true; api.done(0); } if (dio && ghosted && on.size >= 3) api.done(1);
    }
    draw();
  });

  add('poll', (el, t, api) => {
    const RT = [1, 3, 6, 10, 15, 20, 25, 30], PT = [5, 10, 20, 50], T = 100, IN = 4, WK = 1; let n = 3, per = 10; const view = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' });
    el.append(slider(t('rate'), 0, RT.length - 1, 1, 1, v => t('rv', { n: RT[v] }), v => { n = RT[v]; draw(true); }).el, slider(t('per'), 0, PT.length - 1, 1, 1, v => t('pv', { n: PT[v] }), v => { per = PT[v]; draw(true); }).el, view, msg);
    function draw(u) {
      const r = rng(3), E = Array.from({ length: n }, (_, i) => (i + .15 + r() * .7) * T / n), I = [], P = []; let now = 0, dl = 0, dn = 0;
      for (const e of E) { const a = Math.max(now, e); if (a + IN + WK > T + 6) break; I.push([a, IN, 0], [a + IN, WK, 1]); now = a + IN + WK; dl += now - e; dn++; } const cl = B => B.filter(b => b[0] < T).map(([a, w, c]) => [a, Math.min(w, T - a), c]), ri = { use: dn < n ? 100 : cl(I).reduce((a, b) => a + b[1], 0), d: dl / Math.max(1, dn), left: n - dn };
      let q = 0; dl = dn = 0; now = 0; for (let k = per; k <= T; k += per) { let a = Math.max(k, now); if (a > T) break; P.push([a, 1, 0]); a += 1; while (q < n && E[q] <= a - 1 ) { P.push([a, WK, 1]); a += WK; dl += a - E[q]; q++; dn++; } now = a; } const rp = { use: cl(P).reduce((a, b) => a + b[1], 0), d: dl / Math.max(1, dn), left: n - dn };
      const g = svg(720, 236, { 'aria-label': t('aria') }), X = v => 10 + v / T * 700, row = (y, k, B) => { g.append(txt(10, y - 8, t(k), 'b'), s('rect', { x: 10, y, width: 700, height: 30, class: 'fx' })); cl(B).forEach(([a, w, c]) => g.append(s('rect', { x: X(a), y, width: Math.max(1, w * 7 - .6), height: 30, class: c ? 'fb' : 'fa' }))); };
      g.append(txt(10, 18, t('ev'), 's')); E.forEach(e => g.append(line(X(e), 26, X(e), 44, 'ln'), s('circle', { cx: X(e), cy: 26, r: 4, class: 'fk' }))); row(78, 'int', I); row(148, 'pol', P); for (let v = 0; v <= 100; v += 20) g.append(txt(X(v), 200, v, 's mono ' + (v === 0 ? '' : v === 100 ? 'e' : 'm'))); g.append(txt(710, 222, t('us'), 's e'));
      const sw = c => h('span', { style: `display:inline-block;width:14px;height:14px;border-radius:3px;background:${c};vertical-align:-2px` }), td = (x, c) => h('td', { style: 'text-align:right;white-space:nowrap', class: c || '' }, x);
      view.replaceChildren(g, h('p', { class: 'lbl' }, sw('var(--acc)'), ' ' + t('l1') + '　', sw('var(--blue)'), ' ' + t('l2')), h('div', { class: 'scroll' }, h('table', { class: 't' }, h('tr', {}, h('th', {}, ''), h('th', {}, t('int')), h('th', {}, t('pol'))), ...[['cpu', x => Math.round(x.use) + '%'], ['dly', x => x.d.toFixed(1) + ' ' + t('us')], ['left', x => x.left + ' ' + t('kn')]].map(([k, f]) => h('tr', {}, h('td', {}, t(k)), td(f(ri), k === 'left' && ri.left ? 'ng' : ''), td(f(rp), k === 'left' && rp.left ? 'ng' : ''))))));
      msg.innerHTML = t.html(ri.left ? 'r2' : ri.use <= rp.use ? 'r1' : 'r3'); if (!u) return; if (n === 1) api.done(0); if (ri.left && !rp.left) api.done(1);
    }
    draw();
  });

  add('dma', (el, t) => {
    const g = svg(700, 230, { 'aria-label': t('cap') }), seg = (x, y, w, c, k) => g.append(box(x, y, w, 30, 'bx ' + c, 4), txt(x + w / 2, y + 20, t(k), 'm s'));
    g.append(txt(10, 18, t('a'), 'b'), txt(10, 50, t('cpu'), 's'), txt(10, 110, t('b'), 'b'), txt(10, 142, t('cpu'), 's'), txt(10, 190, t('dma'), 's')); seg(100, 30, 80, 'bxb', 'w'); for (let i = 0; i < 6; i++) g.append(box(180 + i * 62, 30, 60, 30, 'bx bxa', 4)); g.append(txt(366, 50, t('c'), 'm b')); seg(554, 30, 136, 'bxb', 'w');
    seg(100, 122, 80, 'bxb', 'w'); seg(180, 122, 56, 'bxa', 'o'); seg(236, 122, 318, 'bxb', 'w'); seg(554, 122, 70, 'bxa', 'i'); seg(624, 122, 66, 'bxb', 'w'); seg(236, 170, 318, 'bxg', 't'); g.append(line(236, 152, 236, 170, 'ln'), line(554, 170, 554, 152, 'ln')); el.append(g);
  });

  add('latency', (el, t, api) => {
    let u = 8, z = 60, cur = 0; const saw = new Set([0]), view = h('div'), read = h('div', { class: 'read' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:5em' });
    el.append(h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('usb')), pick([[8, t('u8')], [1, t('u1')]], 8, v => { u = v; draw(true); }).el, h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('hz')), pick([[60, t('h60')], [144, t('h144')]], 60, v => { z = v; draw(true); }).el, read, view, msg);
    function draw(x) {
      const V = [5, u / 2, .01, 2, 500 / z, 5], C = ['a', 'b', 'k', 'g', 'b', 'r'], sum = V.reduce((a, b) => a + b, 0);
      view.replaceChildren(h('div', { style: 'display:flex;height:44px;border-radius:10px;overflow:hidden;background:var(--soft);margin:8px 0', role: 'img', 'aria-label': t('aria') }, ...V.map((v, i) => h('div', { class: 'cell ' + C[i], style: `width:${v / 25 * 100}%;min-width:3px;padding:0;border-radius:0;${i === cur ? 'outline:3px solid var(--ink);outline-offset:-3px;' : ''}` }))),
        h('div', { style: 'display:grid;gap:4px' }, ...V.map((v, i) => h('button', { type: 'button', 'aria-pressed': String(i === cur), style: `font:inherit;font-size:15px;text-align:left;display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 10px;border-radius:9px;cursor:pointer;color:var(--ink);background:${i === cur ? 'var(--soft)' : 'transparent'};border:1px solid ${i === cur ? 'var(--line)' : 'var(--rule)'}`, onclick: () => { cur = i; saw.add(i); draw(true); if (saw.size === 6) api.done(0); } }, h('span', { class: 'cell ' + C[i], style: 'min-width:0;padding:0;height:18px' }), h('span', {}, `${i + 1}. ${t('s' + i)}`), h('span', { class: 'mono' }, (v < .1 ? '0.01' : v.toFixed(1)) + ' ' + t('ms'))))));
      read.replaceChildren(h('span', {}, t('tot') + ' ', h('b', { class: sum < 20 ? 'ok' : '' }, sum.toFixed(1)), ' ' + t('ms'))); msg.innerHTML = `<b>${cur + 1}. ${t.html('s' + cur)}</b><br>${t.html('d' + cur)}`; if (x && sum < 20) api.done(1);
    }
    draw();
  });
})();
