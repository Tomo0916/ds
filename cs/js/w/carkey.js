/* 技術の紹介「車の鍵：電波をまねされても、開かないように」 */
(() => {
  const { add, h, s, svg, txt, line, box, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  /* 見せるための、小さな「まぜる計算」 */
  const mix = (a, b) => { let x = (a * 2654435761 ^ b * 1597334677) >>> 0; for (let i = 0; i < 3; i++) { x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; } return x >>> 0; }, code = n => String(mix(90210, n) % 1e6).padStart(6, '0');

  add('rollkey', (el, t, api) => {
    const WN = 16; let m = 0, k, c, rec, log, open, want, tried; const view = h('div'), re = () => { k = 0; c = 0; rec = null; log = [t('s0')]; open = null; want = null; tried = false; draw(); };
    const hear = (n, who) => { /* 車が番号を聞く */ const v = m ? code(n) : code(0); if (!m) { open = true; return who === 'k' ? 'f0' : 'f1'; } for (let i = 1; i <= WN; i++) if (code(c + i) === v) { c += i; want = null; open = true; return 'r0'; } open = false; if (who === 'k' && want !== null && n === want + 1) { c = n; want = null; open = true; return 'r3'; } if (who === 'k') { want = n; return 'r2'; } return 'r1'; };
    el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; re(); }).el), view);
    function draw(u) {
      const g = svg(480, 176, { 'aria-label': t('aria') }), far = k - c; g.append(box(8, 20, 132, 74, 'bxb'), txt(74, 44, t('key'), 'm b'), txt(74, 68, m ? t('ban', { n: k }) : t('same'), 'm s'), txt(74, 86, k ? (m ? code(k) : code(0)) : '——', 'm mono'), box(340, 20, 132, 74, open === null ? 'bx' : open ? 'bxg' : 'bxr'), txt(406, 44, t('car'), 'm b'), txt(406, 68, m ? t('ban', { n: c }) : t('same'), 'm s'), txt(406, 86, open === null ? '——' : t(open ? 'op' : 'cl'), 'm b'), box(170, 108, 140, 58, 'bxs'), txt(240, 130, t('th'), 'm b'), txt(240, 152, rec === null ? t('nr') : (m ? code(rec) : code(0)), 'm mono'), line(142, 56, 338, 56, 'lnb'), line(240, 58, 240, 106, 'lns')); if (m) g.append(txt(240, 44, t('gap', { n: far }), 'm s'));
      const r = btn(t('b2'), () => { log = [t(hear(rec, 't'))]; tried = true; draw(1); if (!m) api.done(0); else if (!open) api.done(1); }, ''); r.disabled = rec === null; view.replaceChildren(g, h('div', { class: 'row' }, btn(t('b0'), () => { k++; log = [t(hear(k, 'k'))]; rec = k; draw(1); }, 'primary'), r, btn(t('b1'), () => { k += 6; log = [t(m ? 's1' : 's2', { n: k - c })]; open = null; draw(1); }, ''), btn(t('re'), re, 'sm')), msg(log[0], open === null ? '' : open === (m ? true : !tried) ? 'ok' : open ? 'ng' : '')); tried = false; if (u && m && open === false && want !== null) view.dataset.out = 1; if (u && m && open && view.dataset.out) { api.done(2); delete view.dataset.out; }
    }
    re();
  });

  add('chalresp', (el, t, api) => {
    let b = 3, T = new Map(), q = null, last = null, n = 0, fail = 0; const r = rng(17), view = h('div'), SEC = 424242, max = () => 2 ** b, ans = v => String(mix(SEC, v) % 1e4).padStart(4, '0'), fresh = () => Math.floor(r() * max()); el.append(slider(t('b'), 2, 32, 1, b, v => t('bit', { n: v }), v => { b = +v; T = new Map(); q = null; last = null; n = 0; fail = 0; draw(); }).el, view);
    function draw(u) {
      const g = svg(480, 150, { 'aria-label': t('aria') }); g.append(box(8, 14, 150, 118, 'bx'), txt(83, 38, t('car'), 'm b'), txt(83, 64, t('ask'), 'm s'), txt(83, 90, q === null ? '——' : q.toLocaleString('en-US'), 'm mono b'), box(322, 14, 150, 118, last === 'k' ? 'bxb' : last ? 'bxs' : 'bx'), txt(397, 38, t(last && last !== 'k' ? 'th' : 'key'), 'm b'), txt(397, 64, t('rep'), 'm s'), txt(397, 90, q === null ? '——' : last === 'x' ? '？' : ans(q), 'm mono b'), line(160, 60, 320, 60, 'lnb'), line(320, 100, 160, 100, 'lnb'), txt(240, 52, t('a0'), 'm s'), txt(240, 122, last ? t(last === 'x' ? 'cl' : 'op') : '', 'm b'));
      const go = k => { for (let i = 0; i < k; i++) { q = fresh(); T.set(q, 1); n++; } last = 'k'; draw(1); }, th = btn(t('b1'), () => { q = fresh(); last = T.has(q) ? 't' : 'x'; if (last === 't') { if (b <= 6) api.done(0); } else fail++; draw(1); if (b >= 24 && fail >= 5) api.done(1); }, ''); th.disabled = !T.size; view.replaceChildren(g, h('div', { class: 'row' }, btn(t('b0'), () => go(1), 'primary'), btn(t('b2'), () => go(20), ''), th), h('div', { class: 'read' }, rd(t('got'), t('ko', { n: T.size })), rd(t('all'), t('ko', { n: max().toLocaleString('en-US') })), rd(t('p'), T.size / max() > .001 ? `${(100 * T.size / max()).toFixed(1)}%` : t('zero'))), msg(t(!last ? 's0' : last === 'k' ? 's1' : last === 't' ? 's2' : 's3'), last === 't' ? 'ng' : last === 'x' ? 'ok' : ''));
    }
    draw();
  });

  add('tofkey', (el, t, api) => {
    let d = 15, rl = false, m = 0; const view = h('div'), tg = h('input', { type: 'checkbox' }); tg.addEventListener('change', () => { rl = tg.checked; draw(1); }); el.append(slider(t('d'), 1, 40, 1, d, v => `${v}m`, v => { d = +v; draw(1); }).el, row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(1); }).el), h('label', { class: 'row', style: 'gap:.5em' }, tg, t('rl')), view);
    function draw(u) {
      const g = svg(480, 168, { 'aria-label': t('aria') }), X = v => 70 + v * 9.6, st = rl ? 95 : Math.min(100, 100 / Math.max(1, d) ** 1.3), tm = 2 * d / .2998 + (rl ? 60 : 0), near = m ? tm / 2 * .2998 : (100 / st) ** (1 / 1.3), op = near <= 2.05; g.append(line(20, 126, 470, 126, 'ln'), box(8, 84, 66, 40, op ? 'bxg' : 'bx'), txt(41, 109, t('car'), 'm b'), s('rect', { x: X(d) - 13, y: 92, width: 26, height: 32, rx: 6, class: 'fb' }), txt(X(d), 82, t('key'), 'm b')); const a = s('path', { d: `M76 96Q${(76 + X(d)) / 2} ${96 - Math.min(80, 14 + d * 2)} ${X(d) - 16} 100`, style: `fill:none;stroke:var(--${rl ? 'ng' : 'blue'});stroke-width:3;${rl ? '' : 'stroke-dasharray:6 5'}` }); g.append(a); if (rl) [96, X(d) - 34].forEach(x => g.append(s('circle', { cx: x, cy: 112, r: 11, class: 'fr' }), txt(x, 117, '!', 'm b'))); [0, 10, 20, 30, 40].forEach(v => g.append(txt(X(v), 146, `${v}m`, 'm s mono')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('st'), Math.round(st)), rd(t('tm'), t('ns', { n: tm.toFixed(0) })), rd(t('far'), `${near.toFixed(1)}m`), rd(t('dr'), t(op ? 'op' : 'cl'), op === (d <= 2) ? 'ok' : 'ng')), msg(t(op ? (d <= 2 ? 's0' : 's1') : rl ? 's3' : 's2'), op && d > 2 ? 'ng' : '')); if (!u) return; if (!m && rl && d >= 10) api.done(0); if (m && rl && d >= 10 && !op) api.done(1);
    }
    draw();
  });
})();
