/* 単元「止まるかどうかは、言い当てられない」 */
(() => {
  const { add, h, s, svg, txt, box, line, path, btn, pick } = window.CS;
  const f = v => v.toLocaleString('en-US');

  add('collatz', (el, t, api) => {
    const inp = h('input', { type: 'number', class: 'in', min: 1, max: 99999, value: 6, 'aria-label': t('num') }), out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    function run() {
      const n = Math.round(+inp.value); if (!(n >= 1 && n <= 99999)) { msg.textContent = t('range'); return; }
      const a = [n]; let x = n; while (x !== 1) { x = x % 2 ? 3 * x + 1 : x / 2; a.push(x); }
      const k = a.length - 1, m = Math.max(...a), g = svg(720, 230, { 'aria-label': t('res', { n, k, m: f(m) }) }), X = i => 60 + (k ? i / k : 0) * 640, Y = v => 200 - v / m * 170;
      g.append(line(60, 200, 700, 200, 'lns'), line(60, 30, 700, 30, 'lns dash'), txt(52, 35, f(m), 'e s'), txt(52, 205, '0', 'e s'), txt(700, 222, t('ax', { k }), 'e s'), path(a.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(''), 'lna', { fill: 'none' }));
      if (k <= 40) a.forEach((v, i) => g.append(s('circle', { cx: X(i), cy: Y(v), r: 4, class: 'fa' })));
      out.replaceChildren(g, h('p', { class: 'mono', style: 'font-size:.85em;overflow-wrap:anywhere;margin:.3em 0' }, a.slice(0, 24).join(' → ') + (a.length > 24 ? ' → …' : '')));
      msg.textContent = t('res', { n, k, m: f(m) }); if (n === 27) api.done(0); else if (k >= 100) api.done(1);
    }
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
    el.append(h('div', { class: 'row' }, inp, btn(t('go'), run, 'primary')), msg, out); run();
  });

  add('gyaku', (el, t, api) => {
    let a = null, i = 0; const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const L = ['def gyaku(p):', '    if halts(p, p):', '        while True:', '            pass', '    return'];
    const PATH = { y: [0, 1, 2, 3, 2, 3], n: [0, 1, 4] };
    function draw() {
      const P = a ? PATH[a] : [], cur = a ? P[Math.min(i, P.length - 1)] : -1, end = a && i >= P.length - 1;
      out.replaceChildren(h('div', { class: 'codeb', style: 'margin:.4em 0' }, h('pre', {}, h('code', {}, ...L.map((x, k) => h('span', { style: `display:block;padding:1px 10px;${k === cur ? 'background:var(--accsoft);font-weight:700' : ''}` }, x))))),
        a && !end ? h('div', { class: 'row' }, btn(t('next'), () => { i++; draw(); }, 'primary')) : null);
      if (!a) msg.textContent = t('start'); else if (!end) { msg.className = 'msg'; msg.textContent = t('at' + cur + (cur === 1 ? a : '')); } else { msg.className = 'msg ng'; msg.textContent = t('end' + a); api.done(a === 'y' ? 0 : 1); }
    }
    const pk = pick([['y', t('y')], ['n', t('n')]], null, v => { a = v; i = 0; draw(); });
    el.append(h('p', { class: 'lbl' }, t('ask')), pk.el, out, msg); draw();
  });

  /* 5つの状態までの、いちばん長く動いて止まる機械 */
  const M = { 2: '1RB1LB_1LA1RH', 3: '1RB1RH_1LB0RC_1LC1LA', 4: '1RB1LB_1LA0LC_1RH1LD_1RD0RA', 5: '1RB1LC_1RC1RB_1RD0LE_1LA1LD_1RH0LA' };
  add('beaver', (el, t, api) => {
    let n = 3, T, tape, p, st, k; const S = 13000, out = h('div'), row = h('div', { class: 'row' }), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    function init() { T = M[n].split('_').flatMap(x => [x.slice(0, 3), x.slice(3)]).map(x => [+x[0], x[1] === 'R' ? 1 : -1, x[2] === 'H' ? -1 : x.charCodeAt(2) - 65]); tape = new Uint8Array(2 * S); p = S; st = 0; k = 0; draw(); }
    function go(m) { let q = st, x = p, c = k; const E = c + m; while (q >= 0 && c < E) { const r = T[q * 2 + tape[x]]; tape[x] = r[0]; x += r[1]; q = r[2]; c++; } st = q; p = x; k = c; if (st < 0) { if (n === 3) api.done(0); if (n === 5) api.done(1); } draw(); }
    function draw() {
      const g = svg(720, 128, { 'aria-label': t('aria', { k: f(k) }) }), w = 30, C = 23, a = p - 11;
      for (let i = 0; i < C; i++) { const v = tape[a + i] || 0; g.append(box(15 + i * w, 56, w - 2, 40, i === 11 ? 'bxa' : v ? 'bxb' : 'bx', 4), txt(15 + i * w + 14, 82, v, 'm mono' + (v ? ' b' : ''))); }
      g.append(s('polygon', { points: '350,52 370,52 360,58', class: 'fa' }), box(326, 12, 68, 34, st < 0 ? 'bxk' : 'bxa', 6), txt(360, 35, st < 0 ? t('halt') : t('state', { s: 'ABCDE'[st] }), 'm b s' + (st < 0 ? ' inv' : '')));
      g.append(txt(15, 118, t('tape'), 's'));
      const rows = Array.from({ length: n }, (_, q) => h('tr', { class: q === st ? 'on' : '' }, h('th', {}, 'ABCDE'[q]), ...[0, 1].map(v => { const r = T[q * 2 + v]; return h('td', { style: q === st && (tape[p] || 0) === v ? 'background:var(--accsoft);font-weight:700' : '' }, t('rule', { w: r[0], d: t(r[1] > 0 ? 'rt' : 'lt'), s: r[2] < 0 ? t('halt') : 'ABCDE'[r[2]] })); })));
      out.replaceChildren(g, h('p', { class: 'read' }, h('span', {}, t('steps'), h('b', {}, f(k))), h('span', {}, t('ones'), h('b', {}, f(tape.reduce((x, y) => x + y, 0))))), h('div', { class: 'scroll' }, h('table', { class: 't' }, h('tr', {}, h('th', {}, t('st')), h('th', {}, t('r0')), h('th', {}, t('r1'))), ...rows)));
      row.replaceChildren(...(st < 0 ? [] : [btn(t('one'), () => go(1), 'primary'), btn(t('ten'), () => go(10)), btn(t('mil'), () => go(1e6)), btn(t('all'), () => go(1e8))]), btn(t('reset'), init, 'sm'));
      msg.textContent = st < 0 ? t('done', { k: f(k) }) : k >= 1e6 ? t('long', { k: f(k) }) : '';
    }
    el.append(h('p', { class: 'lbl' }, t('pickn')), pick([2, 3, 4, 5].map(x => [x, String(x)]), n, v => { n = v; init(); }).el, out, row, msg); init();
  });
})();
