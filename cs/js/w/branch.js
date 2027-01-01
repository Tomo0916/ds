/* 講座「見こみのない枝を、切る」：分枝限定法 */
(() => {
  const { add, h, s, svg, txt, box, line, path, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const IT = [[12, 24], [7, 13], [11, 23], [8, 15], [9, 16], [6, 11], [5, 8], [10, 19], [4, 6], [13, 25]], CAP = 38, N = IT.length, OPT = 75;
  const solve = (mode, order, gap, rec) => {
    const I = order === 'hi' ? [...IT].sort((a, b) => b[1] / b[0] - a[1] / a[0]) : IT, rest = []; { let s = 0; rest[N] = 0; for (let j = N - 1; j >= 0; j--) { s += I[j][1]; rest[j] = s; } }
    let best = 0, nodes = 0, cut = 0; const E = [];
    const bound = (i, w, v) => { if (mode === 'none') return 1e9; if (mode === 'sum') return v + rest[i]; let bw = w, bv = v; for (let j = i; j < N; j++) { if (bw + I[j][0] <= CAP) { bw += I[j][0]; bv += I[j][1]; } else { bv += (CAP - bw) * I[j][1] / I[j][0]; break; } } return bv; };
    const go = (i, w, v) => {
      nodes++; if (i === N) { if (v > best) best = v; if (rec) E.push([nodes, i, 1, best]); return; }
      const b = bound(i, w, v);
      if (best > 0 && b <= best * (1 + gap)) { cut++; if (rec) E.push([nodes, i, 0, best]); return; }
      if (rec) E.push([nodes, i, 1, best]);
      if (w + I[i][0] <= CAP) go(i + 1, w + I[i][0], v + I[i][1]); go(i + 1, w, v);
    };
    go(0, 0, 0); return { best, nodes, cut, E };
  };
  add('bbtree', (el, t, api) => {
    let mode = 'none', order = 'moto', gap = 0, u = 0; const view = h('div'), D = new Set();
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('uegen')), pick([['none', t('nashi')], ['sum', t('kantan')], ['lp', t('komakai')]], mode, v => { mode = v; u = 1; draw(); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('junban')), pick([['moto', t('moto')], ['hi', t('hi')]], order, v => { order = v; u = 1; draw(); }).el), slider(t('yurusu'), 0, .15, .05, 0, v => Math.round(v * 100) + '%', v => { gap = +v; u = 1; draw(); }).el, view);
    function draw() {
      const R = solve(mode, order, gap, 1), g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') }), X = n => 30 + n / Math.max(60, R.nodes) * 430, Y = d => 22 + d * 10.6;
      R.E.forEach(([n, d, ok]) => g.append(s('circle', { cx: X(n), cy: Y(d), r: ok ? 1.5 : 3, class: ok ? 'fb' : 'fr', opacity: ok ? .6 : .95 })));
      let b = ''; R.E.forEach(([n, , , bv]) => b += (b ? 'L' : 'M') + X(n).toFixed(1) + ' ' + (170 - bv / OPT * 28).toFixed(1)); g.append(line(30, 170, 460, 170, 'ln'), path(b, 'lng', { style: 'fill:none;stroke-width:2' }), txt(8, 26, t('ue'), 's'), txt(8, 132, t('shita'), 's'), txt(8, 148, t('saiko'), 's g'), txt(460, 178, t('junbann'), 'e s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('mita'), t('ko', { n: R.nodes }), R.nodes < 60 ? 'ok' : R.nodes > 500 ? 'bad' : ''), rd(t('kitta'), t('ko', { n: R.cut })), rd(t('kotae'), R.best, R.best === OPT ? 'ok' : 'bad')), msg(t(mode === 'none' ? 's_zenbu' : R.best < OPT ? 's_gap' : mode === 'sum' ? (order === 'hi' ? 's_sum_hi' : 's_sum') : 's_lp'))); view.dataset.v = [mode, order, gap, R.nodes, R.cut, R.best].join(); if (!u) return; if (mode === 'none') api.done(0); if (mode === 'lp' && R.nodes <= 60 && R.best === OPT) api.done(1); if (R.best < OPT && R.best >= OPT * .9) api.done(2); void D;
    }
    draw();
  });

  add('bbgap', (el, t, api) => {
    let step = 1, u = 0; const view = h('div');
    const LOG = (() => {
      const I = [...IT].sort((a, b) => b[1] / b[0] - a[1] / a[0]); let best = 0; const H = [[0, 0, 0]], log = [];
      const bd = (i, w, v) => { let bw = w, bv = v; for (let j = i; j < N; j++) { if (bw + I[j][0] <= CAP) { bw += I[j][0]; bv += I[j][1]; } else { bv += (CAP - bw) * I[j][1] / I[j][0]; break; } } return bv; };
      while (H.length && log.length < 40) { H.sort((a, b) => bd(b[0], b[1], b[2]) - bd(a[0], a[1], a[2])); const [i, w, v] = H.shift(); if (v > best) best = v; if (i < N) { if (w + I[i][0] <= CAP) H.push([i + 1, w + I[i][0], v + I[i][1]]); H.push([i + 1, w, v]); } const K = H.filter(q => bd(q[0], q[1], q[2]) > best); const up = K.length ? Math.max(...K.map(q => bd(q[0], q[1], q[2]))) : best; log.push([best, Math.max(best, up)]); if (up <= best) break; }
      return log; })();
    el.append(slider(t('susumu'), 1, LOG.length, 1, 1, v => t('kai', { n: v }), v => { step = +v; u = 1; draw(); }).el, view);
    function draw() {
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') }), X = i => 30 + i / Math.max(1, LOG.length - 1) * 430, Y = v => Math.max(12, Math.min(152, 150 - (v - 55) / 30 * 120));
      let a = '', b = ''; LOG.slice(0, step).forEach(([lo, up], i) => { a += (a ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(lo).toFixed(1); b += (b ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(up).toFixed(1); });
      g.append(s('rect', { x: 30, y: Y(LOG[step - 1][1]), width: 430, height: Math.max(0, Y(LOG[step - 1][0]) - Y(LOG[step - 1][1])), class: 'fa', opacity: .14 }), path(b, 'lnr', { style: 'fill:none;stroke-width:2' }), path(a, 'lng', { style: 'fill:none;stroke-width:2' }), line(30, Y(OPT), 460, Y(OPT), 'dash'), txt(34, Y(OPT) - 6, t('saiteki'), 's'), txt(30, 20, t('jougen'), 's r'), txt(120, 20, t('kagen'), 's g'), txt(30, 166, t('kaisu'), 's'));
      const [lo, up] = LOG[step - 1], done = up - lo < .001;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kagen'), lo), rd(t('jougen'), up.toFixed(1)), rd(t('haba'), done ? t('nashi') : (up - lo).toFixed(1), done ? 'ok' : '')), msg(t(done ? 's_owari' : step < 5 ? 's_hajime' : 's_tochu'))); view.dataset.v = [step, lo, up.toFixed(1)].join(); if (u && done) api.done(0);
    }
    draw();
  });

  add('bbcut', (el, t, api) => {
    const CUT = ['nashi', 'yurui', 'kitsui'];
    let n = 6, cur = 'yurui', u = 0; const view = h('div');
    const kazoeru = (bound, kosuu) => {
      const it = IT.slice(0, kosuu); let best = 0, node = 0;
      const rest = []; let a = 0;
      for (let i = it.length - 1; i >= 0; i--) { a += it[i][1]; rest[i] = a; }
      rest[it.length] = 0;
      const ub = (i, w, v) => {
        if (bound === 'nashi') return Infinity;
        if (bound === 'yurui') return v + rest[i];
        let rw = CAP - w, r = v;
        for (let j = i; j < it.length; j++) { const wt = it[j][0], val = it[j][1];
          if (wt <= rw) { rw -= wt; r += val; } else { r += val * rw / wt; break; } }
        return r;
      };
      (function dfs(i, w, v) { node++; if (v > best) best = v;
        if (i >= it.length) return; if (ub(i, w, v) <= best) return;
        if (w + it[i][0] <= CAP) dfs(i + 1, w + it[i][0], v + it[i][1]);
        dfs(i + 1, w, v); })(0, 0, 0);
      return node;
    };
    el.append(slider(t('kosuu'), 4, 10, 1, 6, v => v + t('ko'), v => { n = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick(CUT.map(k => [k, t(k)]), 'yurui', v => { cur = v; u = 1; draw(); }).el), view);
    function draw() {
      const num = CUT.map(k => kazoeru(k === 'nashi' ? 'nashi' : k === 'yurui' ? 'yurui' : 'kitsui', n));
      const ima = num[CUT.indexOf(cur)], mx = Math.max(...num);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku') + '（' + n + t('ko') + '）', 's'));
      CUT.forEach((k, i) => { const y = 44 + i * 40, w = Math.max(3, 300 * num[i] / mx);
        g.append(txt(20, y + 20, t('z_' + k), 's' + (k === cur ? ' ac' : ' g')),
          box(116, y + 4, w, 24, k === cur ? 'bxa' : 'bxs', 3),
          txt(122 + w, y + 20, num[i].toLocaleString() + t('kai'), 's')); });
      g.append(txt(20, 178, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kosuu'), n + t('ko')), rd(t('ima'), t('z_' + cur)), rd(t('shirabeta'), ima.toLocaleString() + t('kai'), ima > 100 ? 'bad' : 'ok')),
        msg(t(cur === 'nashi' ? 's_nashi' : cur === 'yurui' ? 's_yurui' : 's_kitsui')));
      view.dataset.v = [n, cur, num.join('-')].join(); if (!u) return;
      if (cur === 'nashi' && n === 10) api.done(0);
      if (cur === 'kitsui' && n === 10) api.done(1);
    }
    draw();
  });
})();
