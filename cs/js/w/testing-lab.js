/* 講座：テストとデバッグの、追加の体験 */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));

  /* 1. 途中の値を、のぞく */
  window.CS.add('dbgpeek', (el, t, api) => {
    const R = rng(Date.now() % 77773), F = [x => x * 3, x => x + 200, x => x * 2, x => x - 300, x => x / 2, x => x + 80, x => x * 2, x => x - 60]; const BUG = [x => x * 2, x => x + 20, x => x + 2, x => x + 300, x => x / 5, x => x - 80, x => x * 3, x => x - 600]; let x0, bug, seen, ans; const view = h('div');
    function reset() { x0 = 100 * (2 + Math.floor(R() * 6)); bug = Math.floor(R() * 8); seen = new Set(); ans = -1; draw(); }
    function draw() {
      let v = x0; const rows = F.map((f, i) => { v = i === bug ? BUG[i](v) : f(v); const val = v, open = seen.has(i) || i === 7; return h('tr', {}, h('td', {}, String(i + 1)), h('td', {}, t('g' + i)), h('td', { style: 'text-align:right;min-width:4em' }, open ? h('b', {}, val) : btn(t('miru'), () => { if (ans < 0) { seen.add(i); draw(); } }, 'sm')), h('td', {}, btn(t('hannin'), () => { if (ans >= 0) return; ans = i; if (i === bug) { api.done(0); if (seen.size <= 3) api.done(1); } draw(); }, 'sm'))); });
      const good = F.reduce((a, f) => f(a), x0);
      view.replaceChildren(h('p', {}, t('nyu', { n: x0, g: good })), h('table', { class: 't' }, h('tbody', {}, ...rows)), h('div', { class: 'reads' }, read(t('mita'), t('kasho', { n: seen.size }))), h('p', { class: 'msg' }, ans < 0 ? t('s0') : ans === bug ? t('s_ok') : t('s_ng', { n: bug + 1 })));
    }
    el.append(view, h('div', { class: 'row' }, btn(t('tsugi'), reset))); reset();
  });

  /* 2. 直ったと、言えるまで */
  window.CS.add('dbgsure', (el, t, api) => {
    let p = 10, n = 5; const view = h('div');
    function draw(u) {
      const v = svg(480, 190, { 'aria-label': t('aria'), 'data-fit': 1 }), X = k => 44 + k / 200 * 420, Y = q => 160 - q * 140, f = k => (1 - p / 100) ** k; for (const q of [0, .5, 1]) v.append(line(44, Y(q), 464, Y(q), 'lns'), txt(40, Y(q) + 4, q * 100 + '%', 'e s')); let d = ''; for (let k = 0; k <= 200; k++) d += `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(f(k)).toFixed(1)}`; v.append(path(d, 'lnb'), line(X(0), Y(.05), X(200), Y(.05), 'lnr dash'), s('circle', { cx: X(n), cy: Y(f(n)), r: 7, class: 'fa' })); [0, 50, 100, 150, 200].forEach(k => v.append(txt(X(k), 180, k, 'm s')));
      const q = f(n); view.replaceChildren(v, h('div', { class: 'reads' }, read(t('guzen'), (q * 100).toFixed(q < .1 ? 1 : 0) + '%')), h('p', { class: 'msg' }, q > .3 ? t('s_ng') : q > .05 ? t('s_mid') : t('s_ok')));
      if (u) { if (q <= .05 && p === 10) api.done(0); if (q <= .05 && p <= 2) api.done(1); }
    }
    el.append(slider(t('okiru'), 1, 50, 1, p, v => v + '%', v => { p = v; draw(1); }).el, slider(t('kaisu'), 1, 200, 1, n, v => t('kai', { n: v }), v => { n = v; draw(1); }).el, view); draw();
  });
})();
