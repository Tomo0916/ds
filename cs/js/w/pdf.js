/* 技術の紹介「PDF：どこで開いても同じ形」 */
(() => {
  const { add, h, s, svg, txt, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x), sm = x => h('p', { class: 'lbl', style: 'margin:.5em 0 .2em' }, x);

  add('pdfpage', (el, t, api) => {
    const ON = '#d9480f', C = ['0.85 0.28 0.06 rg', '0 150 300 30 re f', '0 g', `BT /F1 24 Tf 20 110 Td (${t('tx')}) Tj ET`, `BT /F1 14 Tf 20 75 Td (${t('nm')}) Tj ET`, `BT /F1 14 Tf 190 75 Td (${t('sum')}) Tj ET`, '20 65 m 280 65 l S'], quiet = new Set(); let n = 0; const view = h('div'), bt = btn(t('s'), () => { if (n >= 7) return; if (n === 0 || n === 2) { quiet.add(n); if (quiet.size === 2) api.done(1); } n++; if (n === 7) api.done(0); draw(); }, 'primary');
    el.append(h('div', { class: 'row' }, bt, btn(t('re'), () => { n = 0; draw(); }, 'sm')), view);
    function draw() {
      bt.disabled = n >= 7; const g = svg(300, 180, { 'aria-label': t('aria'), style: 'width:100%;max-width:440px;display:block;margin:8px auto;border-radius:6px' }), T = (x, y, z, w) => s('text', { x, y: 180 - y, style: `font-size:${z}px;fill:#111;font-weight:${z > 20 ? 700 : 400}` }, w); g.append(s('rect', { width: 300, height: 180, style: 'fill:#fff' }));
      [null, () => s('rect', { x: 0, y: 0, width: 300, height: 30, style: `fill:${ON}` }), null, () => T(20, 110, 24, t('tx')), () => T(20, 75, 14, t('nm')), () => T(190, 75, 14, t('sum')), () => s('line', { x1: 20, y1: 115, x2: 280, y2: 115, style: 'stroke:#111;stroke-width:1' })].slice(0, n).forEach(f => f && g.append(f()));
      view.replaceChildren(g, h('div', { style: 'border:2px solid var(--line);border-radius:10px;overflow:hidden;font-size:14px' }, ...C.map((c, i) => h('div', { style: `padding:5px 10px;border-top:${i ? 1 : 0}px solid var(--rule);background:var(${i === n - 1 ? '--accsoft' : '--card'});opacity:${i < n ? 1 : .45}` }, h('code', { style: 'background:none;padding:0;font-weight:700;overflow-wrap:anywhere' }, c), h('div', { style: 'color:var(--sub);font-size:13px' }, t('p' + i))))), msg(t(!n ? 'm0' : n === 7 ? 'm2' : n === 1 || n === 3 ? 'm3' : 'm1')));
    }
    draw();
  });

  add('pdfappend', (el, t, api) => {
    const PG = 50; let F, prev, wrote, m; const view = h('div'), reset = () => { F = [{ k: 1, n: 20 }, { k: 4, n: .4 }]; prev = []; wrote = 0; m = 'm0'; draw(); };
    el.append(h('div', { class: 'row' }, btn(t('a'), () => { if (prev.length >= 6) return; prev.push(F.map(x => ({ ...x }))); const i = F.findIndex(x => x.k === 1 && x.n > 1), G = F.map(x => ({ ...x })); G[i].n -= 1; G.splice(i, 0, { k: 3, n: 1 }); F = [...G, { k: 2, n: 1 }, { k: 4, n: .1 }]; wrote = PG + 5; m = 'm1'; draw(); }, ''), btn(t('b'), () => { F = [{ k: 1, n: 20 }, { k: 4, n: .4 }]; prev = []; wrote = 1020; m = 'm2'; draw(); }, ''), btn(t('c'), () => { if (prev.length) { F = prev.pop(); wrote = 0; m = 'm3'; api.done(0); } else { if (m === 'm2') api.done(1); if (m === 'm2' || m === 'm4') m = 'm4'; } draw(); }, 'primary'), btn(t('re'), reset, 'sm')), view);
    function draw() {
      const C = { 1: '--blue', 2: '--ok', 3: '--ng', 4: '--sub' }, tot = F.reduce((a, x) => a + x.n, 0), old = F.filter(x => x.k === 3).reduce((a, x) => a + x.n, 0), key = [1, 2, 3, 4].map(k => h('span', { style: 'font-size:14px' }, h('i', { style: `display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;background:var(${C[k]})` }), t('o' + k)));
      view.replaceChildren(h('div', { role: 'img', 'aria-label': t('aria'), style: 'display:flex;height:44px;border-radius:8px;overflow:hidden;background:var(--soft);margin:12px 0 8px' }, ...F.map(x => h('div', { style: `width:${x.n / Math.max(27.5, tot) * 100}%;background:var(${C[x.k]});border-right:1.5px solid var(--card)` }))), h('div', { style: 'display:flex;gap:6px 18px;flex-wrap:wrap' }, ...key), h('div', { class: 'read' }, rd(t('sz'), t('kb', { n: Math.round(tot * PG).toLocaleString('en') })), rd(t('wr'), t('kb', { n: wrote.toLocaleString('en') })), rd(t('old'), t('kb', { n: old * PG }), old ? 'ng' : 'ok')), msg(t(m)));
    }
    reset();
  });

  add('redact', (el, t, api) => {
    let k = 0; const view = h('div'); el.append(row(t('k'), pick([0, 1, 2, 3].map(i => [i, t('k' + i)]), 0, v => { k = +v; if (k === 1) api.done(0); if (k === 2) api.done(1); draw(); }).el), view);
    function draw() {
      const g = svg(360, 150, { 'aria-label': t('aria'), style: 'width:100%;max-width:480px;display:block;border-radius:6px' }), T = (x, y, z, w, b) => s('text', { x, y, style: `font-size:${z}px;fill:#111;font-weight:${b ? 700 : 400}` }, w); g.append(s('rect', { width: 360, height: 150, style: 'fill:#fff' }), T(20, 38, 20, t('l1'), 1), T(20, 80, 15, t('l2')), T(20, 116, 15, t('l3'))); if (k !== 2) g.append(T(130, 80, 15, t('nm'))); if (k) g.append(s('rect', { x: 127, y: 65, width: 82, height: 20, style: 'fill:#000' }));
      const out = k === 3 ? '' : t('l1') + '\n' + t('l2') + (k === 2 ? '' : t('nm')) + '\n' + t('l3');
      view.replaceChildren(sm(t('see')), g, sm(t('cp')), h('pre', { style: 'margin:0;padding:12px;border:2px dashed var(--line);border-radius:10px;min-height:96px;white-space:pre-wrap;font-family:var(--mono);font-size:15px;line-height:1.7;background:var(--card);color:var(--ink)' }, out || t('none')), k ? h('p', { style: 'font-weight:700;margin:.6em 0 0', class: k === 1 ? 'ng' : 'ok' }, t(k === 1 ? 'ng' : 'ok')) : '', msg(t('m' + k)));
    }
    draw();
  });

  add('boxwidth', (el, t, api) => {
    const AW = {}, put = (a, w) => [...a].forEach((c, i) => { AW[c] = w[i]; }); put('abcdefghijklmnopqrstuvwxyz', [556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500]); put('ABCDEFGHIJKLMNOPQRSTUVWXYZ', [667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611]);
    const N = 'Abe Endo Fujita Goto Hayashi Ito Kato Kimura Kondo Mori Nakamura Ogawa Okada Saito Sato Suzuki Tanaka Ueda Watanabe Yamada'.split(' '), W = N.map(n => [...n].reduce((a, c) => a + AW[c], 0) * 12 / 1000), P = [10, 5, 2, 1, .5, .1], order = [16, 9, 4, 12, 6, 0, 18]; let k = 0, p = 1, o = 0; const view = h('div');
    el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; draw(1); }).el), slider(t('p'), 0, 5, 1, p, v => t('pt', { n: P[v] }), v => { p = +v; draw(1); }).el, h('div', { class: 'row' }, btn(t('w'), () => { o++; draw(1); }, 'sm')), view);
    function draw(u) {
      const w = W[order[o % order.length]], L = W.map(x => k || Math.abs(x - w) <= P[p] / 2 + 1e-9), n = L.filter(Boolean).length, bw = k ? 70 : w;
      view.replaceChildren(h('div', { style: 'background:#fff;color:#111;border-radius:6px;padding:12px 16px;display:flex;align-items:center;gap:8px;font-family:Helvetica,Arial,sans-serif;font-size:22px;margin:8px 0' }, 'Name:', h('i', { style: `display:inline-block;height:26px;width:${bw * 22 / 12}px;background:#000` })), h('div', { role: 'group', 'aria-label': t('aria'), style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:6px;margin:10px 0' }, ...N.map((x, i) => h('span', { style: `border:2px solid var(${L[i] ? '--acc' : '--rule'});background:var(${L[i] ? '--accsoft' : '--card'});border-radius:8px;padding:3px 8px;opacity:${L[i] ? 1 : .4};font-weight:${L[i] ? 700 : 400}` }, x, h('small', { class: 'mono', style: 'float:right;color:var(--sub);font-size:11px;line-height:1.9' }, W[i].toFixed(1))))), h('div', { class: 'read' }, rd(t('of'), t('pt', { n: bw.toFixed(1) })), rd(t('r'), t('nin', { n }), n === 1 ? 'ng' : n === 20 ? 'ok' : '')), msg(k ? t('m2') : n === 1 ? t('m0') : n <= 4 ? t('m1', { n }) : t('m3'))); if (!u) return; if (!k && n === 1) api.done(0); if (k) api.done(1);
    }
    draw();
  });
})();
