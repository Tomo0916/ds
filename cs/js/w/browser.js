/* 技術の紹介「ウェブブラウザ」 */
(() => {
  const { add, h, s, svg, txt, line, pick, slider, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('htmltree', (el, t, api) => {
    const S = ['<ul>\n  <li>りんご</li>\n  <li>パン <b>半額</b></li>\n</ul>', '<ul>\n  <li>りんご\n  <li>パン <b>半額</b>\n</ul>', '<p>これは <b>太く <i>ななめ</b> の文字</i> です</p>'], ta = h('textarea', { class: 'in mono', rows: 5, 'aria-label': t('in'), spellcheck: 'false', style: 'width:100%;font-size:14px;line-height:1.5;resize:vertical' }), view = h('div'); let k = 0; ta.value = S[0];
    const pk = pick([0, 1, 2].map(i => [i, t('p' + i)]), 0, v => { k = +v; ta.value = S[k]; draw(1); }); ta.addEventListener('input', () => { k = 3; draw(1); }); el.append(pk.el, ta, view);
    function draw(u) {
      const D = window.DOMParser ? new window.DOMParser().parseFromString(ta.value.slice(0, 1500), 'text/html').body : h('div'), out = []; let n = 0, li = 0; const go = (x, d) => { if (out.length > 60) return; if (x.nodeType === 3) { const v = x.data.replace(/\s+/g, ' ').trim(); if (v) out.push([d, '「' + v + '」', 0]); return; } if (x.nodeType !== 1) return; n++; const g = x.nodeName.toLowerCase(); if (g === 'li') li++; out.push([d, g, 1]); x.childNodes.forEach(c => go(c, d + 1)); }; D.childNodes.forEach(c => go(c, 0));
      view.replaceChildren(h('div', { role: 'group', 'aria-label': t('aria'), style: 'min-height:11em;margin:8px 0;padding:10px 12px;border:2px solid var(--line);border-radius:12px' }, ...out.map(([d, x, g]) => h('div', { style: `margin-left:${Math.min(8, d) * 1.5}em;line-height:1.8${d ? ';border-left:2px solid var(--line);padding-left:.6em' : ''}` }, g ? h('b', { class: 'mono', style: 'color:var(--blue)' }, x) : x))), h('div', { class: 'read' }, rd(t('n'), t('ko', { n }))), msg(t('m' + k).replace(/`/g, ''))); if (!u) return; if (k === 1) api.done(0); if (k === 3 && li >= 4) api.done(1);
    }
    draw();
  });

  add('shiftbox', (el, t, api) => {
    let k = 0, on = false; const view = h('div'); el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; on = false; draw(); }).el), view);
    function draw() {
      const g = svg(480, 310, { 'aria-label': t('aria') }), box = (y, ht, l, f, c, x = 90, w = 300) => { g.append(s('rect', { x, y, width: w, height: ht, rx: 6, style: `fill:var(${f});stroke:var(${c});stroke-width:1.8` }), txt(x + w / 2, y + ht / 2 + 5, l, 'm b')); }; let y = 10; g.append(s('rect', { x: 76, y: 2, width: 328, height: 306, rx: 12, style: 'fill:none;stroke:var(--sub);stroke-width:2' })); const sp = on || k; if (sp) { if (on) box(y, 54, t('img'), '--okbg', '--ok'); else g.append(s('rect', { x: 90, y, width: 300, height: 54, rx: 6, style: 'fill:none;stroke:var(--sub);stroke-width:1.5;stroke-dasharray:6 5' }), txt(240, y + 32, t('wait'), 'm s')); y += 64; }
      box(y, 40, t('a'), '--soft', '--sub'); y += 50; box(y, 40, t('b'), '--soft', '--sub'); y += 50; box(y, 54, t('bt'), '--ngbg', '--ng'); box(y + 64, 54, t('cx'), '--bluesoft', '--blue'); const py = (k ? 64 : 0) + 110 + 64 + 27; g.append(s('circle', { cx: 330, cy: py, r: 13, style: 'fill:none;stroke:var(--acc);stroke-width:4' }), s('circle', { cx: 330, cy: py, r: 3, class: 'fa' }));
      const bad = on && !k; view.replaceChildren(g, h('div', { class: 'row' }, btn(t('go'), () => { on = true; api.done(k); draw(); }, 'primary'), btn(t('re'), () => { on = false; draw(); }, 'sm')), h('div', { class: 'read' }, rd(t('mv'), t('ko', { n: bad ? 4 : 0 }), bad ? 'ng' : ''), rd(t('px'), t('pt', { n: bad ? 64 : 0 }), bad ? 'ng' : '')), msg(t(!on ? 'm0' : k ? 'm2' : 'm1')));
    }
    draw();
  });

  add('thrash', (el, t, api) => {
    let n = 20, o = 0; const view = h('div'); el.append(slider(t('n'), 10, 200, 10, n, v => t('ko', { n: v }), v => { n = +v; draw(1); }).el, row(t('o'), pick([[0, t('o0')], [1, t('o1')]], 0, v => { o = +v; draw(1); }).el), view);
    function draw(u) {
      const js = n * .01, L = .4 + n * .012, c = o ? 1 : n, T = js + c * L, g = svg(480, 118, { 'aria-label': t('aria') }), sc = Math.max(20, T) / 456, X = v => 12 + v / sc, k = Math.min(c, 60); let x = 0; for (let i = 0; i < k; i++) { const a = js / k, b = c * L / k; g.append(s('rect', { x: X(x), y: 34, width: Math.max(.6, a / sc), height: 42, class: 'fb' }), s('rect', { x: X(x + a), y: 34, width: Math.max(.6, b / sc), height: 42, class: 'fa' })); x += a + b; } g.append(line(X(16.7), 22, X(16.7), 90, 'ln lnr dash'), txt(Math.min(400, Math.max(12, X(16.7) - 34)), 16, t('lim'), 's b r'), txt(12, 108, '0', 's mono'), txt(468, 108, t('ms', { n: Math.round(sc * 456) }), 'e s mono'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('c'), t('ti', { n: c })), rd(t('t'), t('ms', { n: T.toFixed(1) }), T > 16.7 ? 'ng' : 'ok')), msg(t('m' + o))); if (!u) return; if (!o && T > 16.7) api.done(0); if (o && n === 200 && T <= 16.7) api.done(1);
    }
    draw();
  });

  add('loadorder', (el, t, api) => {
    let k = 0; const S = new Set([0]), view = h('div'); el.append(row(t('k'), pick([[0, t('k0')], [1, t('k1')]], 0, v => { k = +v; S.add(k); if (S.size === 2) api.done(0); draw(); }).el), view);
    function draw() {
      const R = k ? [['h', [[0, 40]]], ['c', [[5, 105]]], ['j', [[5, 305]]], ['r', [[305, 405]]]] : [['h', [[0, 5], [405, 440]], [5, 405]], ['c', [[5, 105]]], ['j', [[5, 305]]], ['r', [[305, 405]]]], see = k ? 115 : 450, run = k ? 405 : 450, g = svg(480, 212, { 'aria-label': t('aria') }), X = v => 12 + v / 480 * 456, C = { h: '--blue', c: '--ok', j: '--sub', r: '--acc' };
      R.forEach(([n, B, w], i) => { const y = 8 + i * 45; g.append(txt(12, y + 12, t(n), 's b')); if (w) g.append(s('rect', { x: X(w[0]), y: y + 18, width: X(w[1]) - X(w[0]), height: 18, style: 'fill:none;stroke:var(--sub);stroke-width:1.4;stroke-dasharray:5 4' }), txt(X(200), y + 32, t('wait'), 'm s')); B.forEach(([a, b]) => g.append(s('rect', { x: X(a), y: y + 18, width: Math.max(4, X(b) - X(a)), height: 18, rx: 3, style: `fill:var(${C[n]})` }))); }); g.append(line(X(see), 8, X(see), 190, 'ln lna'), txt(X(see) + (k ? 6 : -6), 206, t('f'), (k ? '' : 'e ') + 's b'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('f'), t('ms', { n: see }), k ? 'ok' : 'ng'), rd(t('w'), t('ms', { n: run }))), msg(t('m' + k)));
    }
    draw();
  });
})();
