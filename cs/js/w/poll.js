/* 講座「一部だけ聞いて、全体を知る」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), pc = v => (v * 100).toFixed(1) + '%', J = v => Math.round(v).toLocaleString('ja-JP');

  add('soupspoon', (el, t, api) => {
    const NS = [10, 30, 100, 300, 1000, 3000], TR = .54, PS = [1e4, 1e6, 1e8]; let k = 2, pi = 1, sd = 1, small = {}; const view = h('div'); el.append(slider(t('n'), 0, 5, 1, k, v => t('nin', { n: J(NS[v]) }), v => { k = +v; draw(1); }).el, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('pop')), pick(PS.map((_, i) => [i, t('p' + i)]), pi, v => { pi = +v; draw(1); }).el), h('div', { class: 'row' }, btn(t('re'), () => { sd++; draw(1); }, 'sm')), view);
    function draw(u) {
      const n = NS[k], N = PS[pi], r = rng(sd * 97 + k), f = Math.sqrt((N - n) / (N - 1)), R = [...Array(200)].map(() => { let c = 0; for (let i = 0; i < n; i++) c += r() < TR; return TR + (c / n - TR) * f; }), H = Array(41).fill(0), e = 1.96 * Math.sqrt(TR * (1 - TR) / n) * f, bad = R.filter(v => v < .5).length; R.forEach(v => { const j = Math.round((v - .14) / .02); if (j >= 0 && j < 41) H[j]++; });
      const mx = Math.max(...H), g = svg(480, 168, { 'data-fit': 1, 'aria-label': t('aria', { e: (e * 100).toFixed(1) }) }), X = v => 20 + (v - .13) / .82 * 440; H.forEach((c, j) => c && g.append(s('rect', { x: X(.14 + j * .02 - .01) + 1, y: 130 - c / mx * 100, width: 9, height: c / mx * 100, class: .14 + j * .02 < .495 ? 'fr' : 'fa' }))); g.append(line(20, 130, 460, 130, 'ln')); [.2, .4, .6, .8].forEach(v => g.append(txt(X(v), 146, v * 100 + '%', 'm s'))); g.append(s('line', { x1: X(TR), y1: 18, x2: X(TR), y2: 130, class: 'ln lng dash' }), txt(X(TR), 13, t('tr'), 'm s'), txt(240, 164, t('ax'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('er'), '±' + (e * 100).toFixed(1), e < .035 ? 'ok' : ''), rd(t('bad'), t('kai', { n: bad }), bad > 20 ? 'ng' : '')), msg(t(n <= 30 ? 's0' : n >= 1000 ? (pi === 2 ? 's3' : 's2') : 's1'), n >= 1000 ? 'ok' : '')); if (!u) return; if (e < .035) api.done(0); if (n === 1000) { small[pi] = 1; if (small[0] && small[2]) api.done(1); }
    }
    draw();
  });

  add('whoanswers', (el, t, api) => {
    const NS = [1e3, 1e4, 1e5, 1e6, 1e7]; let a = 30, b = 30, k = 2; const view = h('div'), P = .55, sa = slider(t('a'), 5, 60, 1, a, v => v + '%', v => { a = +v; draw(1); }), sb = slider(t('b'), 5, 60, 1, b, v => v + '%', v => { b = +v; draw(1); }); el.append(sa.el, sb.el, slider(t('n'), 0, 4, 1, k, v => t('nin', { n: J(NS[v]) }), v => { k = +v; draw(1); }).el, view);
    function draw(u) {
      const q = a / 100, w = b / 100, n = NS[k], got = n * (P * q + (1 - P) * w), r = rng(k * 7 + 3), z = (r() + r() + r() + r() - 2) * 1.7, e = P * q / (P * q + (1 - P) * w) + z * .5 / Math.sqrt(got), off = (e - P) * 100, g = svg(480, 124, { 'data-fit': 1, 'aria-label': t('aria') }); [['tr', P, 'fg'], ['es', e, 'fa']].forEach(([m, v, c], i) => { const y = 10 + i * 42; g.append(txt(118, y + 20, t(m), 'e s'), s('rect', { x: 126, y, width: 280, height: 28, rx: 4, class: 'bx' }), s('rect', { x: 126, y, width: 280 * v, height: 28, rx: 4, class: c }), txt(414, y + 20, pc(v), 'b s')); }); g.append(s('line', { x1: 266, y1: 4, x2: 266, y2: 88, class: 'ln dash' }), txt(266, 108, t('half'), 'm s'));
      const big = Math.abs(off) > 5; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('got'), t('nin', { n: J(got) })), rd(t('off'), (off > 0 ? '+' : '') + off.toFixed(1), big ? 'ng' : 'ok')), msg(t(big && got > 2e5 ? 's2' : big ? 's1' : a === b ? 's0' : 's3'), big ? 'ng' : '')); if (!u) return; if (big && got > 1e6) api.done(0); if (e < .45 && b > a) api.done(1);
    }
    draw();
  });

  add('weightfix', (el, t, api) => {
    let y = 10, wt = false, hid = false; const view = h('div'), tog = (k, f, get) => { const b = btn(t(k), () => { f(); b.classList.toggle('on', get()); b.setAttribute('aria-pressed', String(get())); draw(1); }, ''); b.setAttribute('aria-pressed', 'false'); return b; }; el.append(slider(t('y'), 5, 60, 5, y, v => v + '%', v => { y = +v; draw(1); }).el, h('div', { class: 'row' }, tog('wt', () => { wt = !wt; }, () => wt), tog('hid', () => { hid = !hid; }, () => hid)), view);
    function draw(u) {
      /* 町：若い40%（賛成70%）、年上60%（賛成40%）→ 52% */
      const TY = .7, TO = .4, SY = hid ? .55 : TY, c = 400 * y / 100, d = 600 * .4, sh = c / (c + d), raw = sh * SY + (1 - sh) * TO, fx = .4 * SY + .6 * TO, v = wt ? fx : raw, T = .52, g = svg(480, 178, { 'data-fit': 1, 'aria-label': t('aria') }), bar = (yy, lab, q, py, po) => { g.append(txt(100, yy + 24, lab, 'e s')); let x = 108; [[q, py, 'y'], [1 - q, po, 'o']].forEach(([w, p, k]) => { const W = 360 * w; g.append(s('rect', { x, y: yy, width: Math.max(1, W - 2), height: 38, class: k === 'y' ? 'bxb' : 'bx' }), s('rect', { x, y: yy + 38 * (1 - p), width: Math.max(1, W - 2), height: 38 * p, class: k === 'y' ? 'fb' : 'fs', ...(k === 'o' ? { style: 'fill:var(--sub)' } : {}) })); x += W; }); }; bar(22, t('town'), .4, TY, TO); bar(94, t(wt ? 'sw' : 'sr'), wt ? .4 : sh, SY, TO); g.append(txt(108, 14, t('lg'), 's'), txt(108, 158, t('w', { a: (wt ? .4 / sh : 1).toFixed(1), b: (wt ? .6 / (1 - sh) : 1).toFixed(1) }), 's'));
      const off = (v - T) * 100; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tr'), pc(T)), rd(t('es'), pc(v), Math.abs(off) < 1 ? 'ok' : 'ng')), msg(t(!wt ? 's0' : hid ? 's2' : y <= 10 ? 's3' : 's1'), wt && !hid ? 'ok' : wt ? 'ng' : '')); if (!u) return; if (wt && !hid) api.done(0); if (wt && hid) api.done(1);
    }
    draw();
  });
})();
