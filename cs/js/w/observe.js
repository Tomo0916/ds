/* 可観測性：ログを番号で追う、時間の内わけ、99%点、警報の決め方 */
(() => {
  const { h, s, svg, txt, box, line, btn, slider, pick, rng } = window.CS;
  const read = (l, v) => h('span', { class: 'read' }, l, h('b', { class: 'mono' }, v));

  /* 1. ログの中から、1人分をさがす */
  window.CS.add('logfollow', (el, t, api) => {
    const L = [['09.02', 1039, 'web', 'a'], ['09.05', 1040, 'web', 'a'], ['09.07', 1039, 'zai', 'b'], ['09.11', 1041, 'web', 'a'], ['09.12', 1040, 'zai', 'c'], ['09.15', 1042, 'web', 'a'], ['09.18', 1041, 'zai', 'b'], ['09.19', 1039, 'pay', 'd'], ['09.21', 1042, 'zai', 'b'], ['09.24', 1041, 'pay', 'd'], ['09.26', 1042, 'pay', 'e'], ['09.31', 1043, 'web', 'a'], ['09.33', 1041, 'pay', 'f'], ['09.35', 1043, 'zai', 'b'], ['09.38', 1039, 'pay', 'f'], ['09.44', 1043, 'pay', 'g'], ['09.52', 1041, 'web', 'j'], ['10.01', 1039, 'web', 'j'], ['19.26', 1042, 'pay', 'h'], ['19.27', 1042, 'zai', 'i']];
    const ERR = 'cgh'; let f = 'all', id = 0, ans = null; const view = h('div');
    const row = h('div');
    function draw() {
      const rows = L.filter(r => f === 'all' || (f === 'err' ? ERR.includes(r[3]) : r[1] === id));
      const list = h('div', { class: 'scroll', style: 'max-height:22em;overflow:auto;font-size:.82em;line-height:1.75' }, ...rows.map(r => h('div', { class: 'mono', style: 'white-space:nowrap;' + (ERR.includes(r[3]) ? 'color:light-dark(#b3261e,#ff8a7a)' : '') }, `10:00:${r[0]} ${r[1]} ${t(r[2])} ${t('m_' + r[3])}`)));
      const q = [['x', t('a_x')], ['y', t('a_y')], ['z', t('a_z')]];
      view.replaceChildren(list, h('div', { class: 'reads' }, read(t('gyo'), rows.length)), h('p', {}, t('toi')), h('div', { class: 'row' }, ...q.map(([k, l]) => btn(l, () => { ans = k; if (k === 'y') api.done(1); draw(); }, 'sm' + (ans === k ? ' on' : '')))), h('p', { class: 'msg' }, ans === null ? (f === 'all' ? t('s_all') : f === 'err' ? t('s_err') : id === 1042 ? t('s_id') : t('s_other')) : t('r_' + ans)));
    }
    const ids = [1039, 1040, 1041, 1042, 1043];
    el.append(pick([['all', t('f_all')], ['err', t('f_err')], ...ids.map(i => [i, String(i)])], 'all', v => { if (v === 'all' || v === 'err') f = v; else { f = 'id'; id = v; if (v === 1042) api.done(0); } ans = null; draw(); }).el, row, view); draw();
  });

  /* 2. 時間の内わけ（滝の図） */
  window.CS.add('tracewater', (el, t, api) => {
    const many = [...Array(30)].map((_, i) => ['db', 60 + i * 52, 48, 2]);
    const C = [
      { b: [['web', 0, 1800, 0], ['zai', 40, 90, 1], ['pay', 140, 180, 1], ['db', 330, 1430, 1]], a: [['web', 0, 420, 0], ['zai', 40, 90, 1], ['pay', 140, 180, 1], ['db', 330, 60, 1]], ok: 'one' },
      { b: [['web', 0, 1720, 0], ['zai', 30, 1620, 1], ...many], a: [['web', 0, 240, 0], ['zai', 30, 140, 1], ['db', 60, 85, 2]], ok: 'join' },
      { b: [['web', 0, 1500, 0], ['osu', 40, 460, 1], ['rev', 510, 480, 1], ['zai', 1000, 440, 1]], a: [['web', 0, 560, 0], ['osu', 40, 460, 1], ['rev', 40, 480, 1], ['zai', 40, 440, 1]], ok: 'par' }];
    let k = 0, ans = null; const good = new Set(), view = h('div');
    function draw() {
      const c = C[k], fixed = ans === c.ok, sp = fixed ? c.a : c.b, tot = sp[0][2], v = svg(480, 210, { 'aria-label': t('aria'), 'data-fit': 1 }), K = 380 / 1800, seen = [];
      sp.forEach(([n, a, d, lv]) => { let i = seen.indexOf(n); if (i < 0) { i = seen.length; seen.push(n); v.append(txt(76, 42 + i * 40, t(n), 'e s')); } v.append(s('rect', { x: 84 + a * K, y: 24 + i * 40, width: Math.max(2, d * K - 1), height: 26, rx: 2, class: lv === 0 ? 'fs' : ['db', 'osu'].includes(n) ? 'fa' : n === 'rev' ? 'fg' : 'fb' })); });
      for (const m of [0, 500, 1000, 1500]) v.append(line(84 + m * K, 14, 84 + m * K, 190, 'lns'), txt(84 + m * K, 204, t('msn', { n: m }), 'm s'));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('all'), t('msn', { n: tot }))), h('div', { class: 'row' }, ...['one', 'join', 'par'].map(o => btn(t('o_' + o), () => { ans = o; if (o === c.ok) { good.add(k); api.done(0); if (good.size === 3) api.done(1); } draw(); }, 'sm' + (ans === o ? ' on' : '')))), h('p', { class: 'msg' }, ans === null ? t('s_q') : fixed ? t('ok' + k) : t('ng')));
    }
    el.append(pick([0, 1, 2].map(i => [i, t('c' + i)]), 0, v => { k = v; ans = null; draw(); }).el, view); draw();
  });

  /* 3. 平均と、99%点 */
  window.CS.add('taillat', (el, t, api) => {
    let p = 0, n = 1; const view = h('div');
    function draw(u) {
      const R = rng(4), a = []; for (let i = 0; i < 1000; i++) { const g = Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R()); a.push(i < p * 10 ? 1700 + 600 * R() : Math.exp(4.3 + g * .3)); }
      const avg = a.reduce((x, y) => x + y, 0) / 1000, so = [...a].sort((x, y) => x - y), md = so[499], p99 = so[989], bad = 1 - Math.pow(1 - p / 100, n);
      const v = svg(480, 210, { 'aria-label': t('aria'), 'data-fit': 1 }), X = m => 30 + (Math.log10(m) - 1.3) / 2.2 * 430, B = Array(44).fill(0);
      a.forEach(m => B[Math.min(43, Math.max(0, Math.floor((X(m) - 30) / 10)))]++); const top = Math.max(...B);
      B.forEach((c, i) => { if (c) { const H = Math.max(2, Math.sqrt(c / top) * 130); v.append(s('rect', { x: 30 + i * 10, y: 160 - H, width: 9, height: H, class: i > 32 ? 'fr' : 'fb' })); } });
      v.append(line(26, 160, 464, 160, 'ln')); for (const m of [30, 100, 300, 1000, 3000]) v.append(txt(X(m), 178, m, 'm s'));
      v.append(txt(464, 200, t('jiku'), 'e s'));
      [[avg, 'lna', 'ha', 16], [p99, 'lnr', 'k99', 32]].forEach(([m, c, l, y]) => v.append(line(X(m), y + 4, X(m), 160, c + ' dash'), txt(X(m) + (X(m) > 380 ? -5 : 5), y + 4, t(l), (X(m) > 380 ? 'e' : '') + ' s')));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('ha'), t('msn', { n: Math.round(avg) })), read(t('ck'), t('msn', { n: Math.round(md) })), read(t('k99'), t('msn', { n: Math.round(p99) })), read(t('pg'), Math.round(bad * 100) + '%')),
        h('p', { class: 'msg' }, p === 0 ? t('s0') : bad >= .5 ? t('s_fan') : p99 > 1000 ? t('s_99') : t('s_few')));
      if (u) { if (p99 > 1000) api.done(0); if (p <= 1 && bad >= .5) api.done(1); }
    }
    el.append(slider(t('oso'), 0, 3, .1, p, v => v.toFixed(1) + '%', v => { p = v; draw(1); }).el, slider(t('bu'), 1, 100, 1, n, v => t('ko', { n: v }), v => { n = v; draw(1); }).el, view); draw();
  });

  /* 4. 警報 */
  window.CS.add('alarmset', (el, t, api) => {
    const N = 144, R = rng(12), E = [...Array(N)].map(() => .4 + R() * .9); [[14, 6.5], [33, 4.2], [34, 3.1], [52, 8.8], [71, 5.4], [118, 7.1], [131, 3.6]].forEach(([i, v]) => { E[i] = v; });
    const ST = 92, EN = 106; for (let i = ST; i < EN; i++) E[i] = Math.min(4.6, 1.9 + (i - ST) * .75) + R() * .5;
    let th = 2, d = 1; const view = h('div');
    function draw(u) {
      const v = svg(480, 180, { 'aria-label': t('aria'), 'data-fit': 1 }), X = i => 30 + i * 3, Y = e => 150 - e * 14; let run = 0, on = false, fal = 0, hit = null; const marks = [];
      E.forEach((e, i) => { run = e >= th ? run + 1 : 0; if (run >= d && !on) { on = true; const real = i >= ST && i < EN + 1; if (real) { if (hit === null) hit = i; } else fal++; marks.push([i, real]); } if (run === 0) on = false; });
      v.append(s('rect', { x: X(ST), y: 14, width: (EN - ST) * 3, height: 136, class: 'fs', opacity: .35 }));
      E.forEach((e, i) => v.append(s('rect', { x: X(i), y: Y(e), width: 2.4, height: 150 - Y(e), class: e >= th ? 'fa' : 'fb' })));
      v.append(line(30, Y(th), 462, Y(th), 'lnr dash'), line(26, 150, 464, 150, 'ln')); [0, 6, 12, 18, 24].forEach(q => v.append(txt(X(q * 6), 168, t('ji', { n: q }), 'm s')));
      marks.forEach(([i, r]) => v.append(s('circle', { cx: X(i) + 1, cy: 10, r: 5, class: r ? 'fg' : 'fr' })));
      const mi = hit === null ? null : (hit - ST + 1) * 10;
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kara'), fal), read(t('kizu'), mi === null ? t('nashi') : t('fun', { n: mi }))), h('p', { class: 'msg' }, mi === null ? t('s_miss') : fal > 2 ? t('s_wolf') : fal > 0 ? t('s_near') : mi <= 40 ? t('s_good') : t('s_slow')));
      if (u) { if (fal === 0 && mi !== null) api.done(0); if (fal === 0 && mi !== null && mi <= 40) api.done(1); }
    }
    el.append(slider(t('th'), 1, 9, .5, th, v => v + '%', v => { th = v; draw(1); }).el, slider(t('du'), 1, 8, 1, d, v => t('fun', { n: v * 10 }), v => { d = v; draw(1); }).el, view); draw();
  });
})();
