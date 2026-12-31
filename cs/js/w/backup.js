/* 講座：消えたデータを、もどす */
(() => {
  const { h, s, svg, txt, line, btn, slider, pick } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));

  /* 1. 全部、差分、増分 */
  window.CS.add('bkplan', (el, t, api) => {
    let z = 'zen', c = 5, br = 0, u = false; const seen = new Set(), view = h('div'), FULL = 100;
    function draw() {
      const size = d => z === 'zen' || d % 7 === 0 ? FULL : z === 'zou' ? c : Math.min(FULL, c * (d % 7)), need = d => { const b = d - d % 7; return z === 'zen' || d === b ? [d] : z === 'sa' ? [b, d] : Array.from({ length: d - b + 1 }, (_, i) => b + i); }, bad = br ? 9 : -1; let last = 13; while (last >= 0 && need(last).includes(bad)) last--;
      const N = need(last), g = svg(480, 186, { 'data-fit': 1, 'aria-label': t('aria') }); let tot = 0; for (let d = 0; d < 14; d++) { const v = size(d), x = 26 + d * 32, H = Math.max(4, v * 1.3); tot += v; g.append(s('rect', { x, y: 154 - H, width: 24, height: H, rx: 3, class: d === bad ? 'fr' : N.includes(d) ? 'fa' : 'fs' }), txt(x + 12, 172, d + 1, 'm s')); } g.append(line(20, 154, 472, 154, 'ln'), txt(26, 14, t('tate'), 's'), txt(472, 184, t('nichime'), 'e s'));
      if (u) seen.add(z); view.replaceChildren(g, h('div', { class: 'reads' }, read(t('youryou'), t('gb', { n: tot })), read(t('iru'), t('ko', { n: N.length })), read(t('atarashii'), t('hi', { n: last + 1 }))), h('p', { class: 'msg' }, t(br ? (z === 'zou' ? 'b_zou' : z === 'sa' ? 'b_sa' : 'b_zen') : 's_' + z))); if (seen.size === 3) api.done(0); if (u && br && z === 'zou') api.done(1);
    }
    el.append(pick([['zen', t('zen')], ['sa', t('sa')], ['zou', t('zou')]], z, v => { u = true; z = v; draw(); }).el, slider(t('kawaru'), 1, 20, 1, c, v => t('gb', { n: v }), v => { u = true; c = v; draw(); }).el, pick([[0, t('br0')], [1, t('br1')]], br, v => { u = true; br = +v; draw(); }).el, view); draw();
  });

  /* 2. いつまで、さかのぼれるか */
  window.CS.add('bkwhen', (el, t, api) => {
    const I = [1, 6, 24, 168]; let i = 2, n = 7, d = 10, u = false; const view = h('div'), hh = v => v < 24 ? t('jikan', { n: v }) : t('nichi', { n: Math.round(v / 24) });
    function draw() {
      const span = I[i] * (n - 1), ago = d * 24, ok = span >= ago, T = 30 * 24, X = v => 460 - Math.min(v, T) / T * 430, g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(line(20, 70, 470, 70, 'ln')); for (const q of [0, 7, 14, 21, 28]) g.append(line(X(q * 24), 66, X(q * 24), 74, 'ln'), txt(X(q * 24), 92, q ? t('mae', { n: q }) : t('ima'), (q ? 'm' : 'e') + ' s')); g.append(s('rect', { x: X(ago), y: 40, width: X(0) - X(ago), height: 30, class: 'bxr' }), txt(X(ago), 32, t('kowareta'), 'm s r'), line(X(ago), 38, X(ago), 104, 'lnr', { 'stroke-width': 3 })); for (let k = 0; k < n && I[i] * k <= T; k++) { const a = I[i] * k; g.append(s('circle', { cx: X(a), cy: 70, r: i === 0 ? 2.5 : 5, class: a >= ago ? 'fg' : 'fr' })); } const use = ok ? Math.ceil(ago / I[i] + 1e-9) * I[i] - ago : 0;
      view.replaceChildren(g, h('div', { class: 'reads' }, read(t('sakanobori'), hh(span)), read(t('ushinau'), ok ? t('saidai', { n: hh(I[i]) }) : t('zenbu'))), h('p', { class: 'msg' }, t(ok ? (I[i] > 24 ? 's_arai' : 's_ok') : 's_dame'))); if (u && !ok) api.done(0); if (u && ok && d >= 14 && I[i] <= 24 && n <= 20) api.done(1);
    }
    el.append(slider(t('kankaku'), 0, 3, 1, i, v => hh(I[v]), v => { u = true; i = v; draw(); }).el, slider(t('sedai'), 2, 40, 1, n, v => t('ko', { n: v }), v => { u = true; n = v; draw(); }).el, slider(t('kizuku'), 0, 28, 1, d, v => t('nichi', { n: v }), v => { u = true; d = v; draw(); }).el, view); draw();
  });

  /* 3. 何が起きても、もどせるか */
  window.CS.add('bksan', (el, t, api) => {
    const P = { pc: [1, null, null, null], usb: [1, 1, null, null], douki: [null, 0, 0, null], hiki: [24, 24, null, 24], tooi: [168, 168, 168, 168] }, E = ['kesu', 'kosho', 'kaji', 'ransom']; const on = new Set(['usb']); let u = false; const ob = h('div'), view = h('div'), tm = v => v === null ? t('dame') : v === 0 ? t('sugu') : v < 24 ? t('jikan', { n: v }) : t('nichi', { n: v / 24 });
    function draw() {
      ob.replaceChildren(h('div', { class: 'row' }, ...Object.keys(P).map(k => btn((on.has(k) ? '✓ ' : '') + t('p_' + k), () => { u = true; on.has(k) ? on.delete(k) : on.add(k); draw(); }, on.has(k) ? 'pri' : ''))));
      const R = E.map((_, j) => { const v = [...on].map(k => P[k][j]).filter(x => x !== null); return v.length ? Math.min(...v) : null; }), all = R.every(x => x !== null), day = all && Math.max(...R) <= 24; view.replaceChildren(h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, t('dekigoto')), h('th', {}, t('kekka')))), h('tbody', {}, ...E.map((e, j) => h('tr', {}, h('td', {}, t('e_' + e)), h('td', { style: `color:var(--${R[j] === null ? 'ng' : 'ok'})` }, (R[j] === null ? '✗ ' : '✓ ') + tm(R[j])))))), h('div', { class: 'reads' }, read(t('kazu'), t('ko', { n: on.size }))), h('p', { class: 'msg' }, t(day ? 's_yoi' : all ? 's_furui' : on.has('douki') && R[0] === null ? 's_douki' : 's_ana')));
      if (u && on.size >= 2 && !all) api.done(0); if (u && day && on.size === 2) api.done(1);
    }
    el.append(ob, view); draw();
  });
})();
