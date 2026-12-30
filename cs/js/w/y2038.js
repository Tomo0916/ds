/* 技術の紹介「2038年問題」 */
(() => {
  const { add, h, btn, pick } = window.CS;
  add('clock32', (el, t, api) => {
    const MAX = 2 ** 31 - 1; let v = Math.floor(Date.now() / 1000), wide = false, near = false;
    const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const p2 = n => String(n).padStart(2, '0');
    const f = (sec, off) => { const d = new Date((sec + off) * 1000); return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())}`; };
    el.append(pick([[false, t('b32')], [true, t('b64')]], wide, x => { wide = x; if (!wide && v > MAX) v = v - 2 ** 32; msg.textContent = ''; draw(); }).el, out,
      h('div', { class: 'row' }, btn(t('now'), () => { v = Math.floor(Date.now() / 1000); near = false; msg.textContent = ''; draw(); }), btn(t('near'), () => { v = MAX - 3; near = true; msg.textContent = ''; draw(); }), btn(t('p1'), step, 'primary')), msg);
    function step() {
      const over = v === MAX;
      v = over && !wide ? -(2 ** 31) : v + 1;
      if (over) { msg.className = 'msg ' + (wide ? 'ok' : 'ng'); msg.textContent = t(wide ? 'fine' : 'back'); if (near) api.done(wide ? 1 : 0); }
      draw();
    }
    function draw() {
      const b = BigInt.asUintN(wide ? 64 : 32, BigInt(v)).toString(2).padStart(wide ? 64 : 32, '0');
      out.replaceChildren(h('p', { class: 'lbl' }, wide ? t('b64') : t('bits')),
        h('div', { class: 'cellg', style: 'gap:2px' }, ...b.match(/.{8}/g).map(x => h('span', { class: 'cell ' + (x === b.slice(0, 8) && b[0] === '1' ? 'r' : '') }, x))),
        h('p', { class: 'read' }, h('span', {}, t('sec'), h('b', {}, v.toLocaleString('en-US').replace('-', '−')))),
        h('table', { class: 't' }, h('tr', {}, h('th', {}, t('utc')), h('td', { class: 'mono' }, f(v, 0))), h('tr', {}, h('th', {}, t('jst')), h('td', { class: 'mono' }, f(v, 9 * 3600)))));
    }
    draw();
  });
})();

/* 数え方と、終わりの日 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m);
  add('epochs', (el, t, api) => {
    const K = [[1900, 2000, 'y2'], [1999.64, 2019.27, 'gps'], [1901.95, 2038.05, 's32'], [1900, 2036.1, 'ntp'], [1970, 2106.1, 'u32'], [1980, 2108, 'fat'], [-1e9, 1e9, 's64']]; let y = 2026; const view = h('div'), X = v => 150 + (Math.max(1890, Math.min(2200, v)) - 1890) * 1.8;
    el.append(slider(t('y'), 1900, 2200, 1, y, v => t('yy', { n: v }), v => { y = v; draw(); }).el, view);
    function draw() {
      const S = svg(720, 30 + K.length * 32, { 'aria-label': t('aria') }); let ok = 0; [1900, 1950, 2000, 2050, 2100, 2150, 2200].forEach(v => S.append(line(X(v), 22, X(v), 26 + K.length * 32, 'lns'), txt(X(v), 16, v, 'm s mono')));
      K.forEach(([a, b, k], i) => { const g = y >= a && y < b, yy = 30 + i * 32; ok += g; S.append(s('rect', { x: X(a), y: yy, width: X(b) - X(a), height: 22, rx: 5, style: `fill:var(${g ? '--okbg' : '--ngbg'});stroke:var(${g ? '--ok' : '--ng'})` }), txt(144, yy + 16, t(k), 'e s' + (g ? ' b' : ''))); if (b < 3000) S.append(X(b) - X(a) < 60 ? txt(X(b) + 6, yy + 16, t(k + 'e'), 's mono') : txt(X(b) - 5, yy + 16, t(k + 'e'), 'e s mono')); }); S.append(line(X(y), 20, X(y), 28 + K.length * 32, 'ln lna'));
      if (y === 2038 || y === 2039) api.done(0); if (ok === 1) api.done(1);
      view.replaceChildren(h('div', { class: 'read' }, rd(t('okn'), `${ok} / ${K.length}`, ok === K.length ? 'ok' : 'ng')), S, msg(t(y < 1970 ? 's3' : y < 2036 ? 's0' : y < 2108 ? 's1' : 's2')));
    }
    draw();
  });
})();
