/* 講座「時間を、配る」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const S = [['A', 0, 7], ['B', 1, 2], ['C', 2, 4], ['D', 3, 1]];
  const COL = { A: 'bxa', B: 'bxb', C: 'bxg', D: 'bxk' };

  add('timeshare', (el, t, api) => {
    let m = 'kita', u = 0; const view = h('div'), mita = new Set(['kita']);
    const kita = () => { let tt = 0; const log = []; S.slice().sort((a, b) => a[1] - b[1]).forEach(([na, k, n]) => { tt = Math.max(tt, k); log.push([na, tt, tt + n]); tt += n; }); return log; };
    const mijikai = () => { const nok = S.map(x => x.slice()); let tt = 0; const log = [];
      while (nok.length) { const kano = nok.filter(x => x[1] <= tt); const sel = (kano.length ? kano : [nok.reduce((a, b) => a[1] < b[1] ? a : b)]).reduce((a, b) => a[2] < b[2] ? a : b);
        tt = Math.max(tt, sel[1]); log.push([sel[0], tt, tt + sel[2]]); tt += sel[2]; nok.splice(nok.indexOf(sel), 1); } return log; };
    const rr = (q = 2) => { const nok = S.map(x => [x[0], x[1], x[2]]); let tt = 0; const log = [], machi = [];
      while (nok.length) { const kano = nok.filter(x => x[1] <= tt);
        if (!kano.length) { tt++; continue; }
        const sel = kano[0]; const d = Math.min(q, sel[2]);
        log.push([sel[0], tt, tt + d]); tt += d; sel[2] -= d;
        nok.splice(nok.indexOf(sel), 1); if (sel[2] > 0) nok.push(sel); }
      return log; };
    el.append(h('div', { class: 'row' }, pick([['kita', t('kita')], ['mijikai', t('mijikai')], ['rr', t('rr')]], 'kita', v => { m = v; u = 1; mita.add(m); draw(); }).el), view);
    function draw() {
      const log = m === 'kita' ? kita() : m === 'mijikai' ? mijikai() : rr();
      const owari = {}; log.forEach(([na, , o]) => owari[na] = o);
      const hajime = {}; log.forEach(([na, hh]) => { if (hajime[na] === undefined) hajime[na] = hh; });
      const kitaT = Object.fromEntries(S.map(x => [x[0], x[1]]));
      const machi = S.map(([na]) => hajime[na] - kitaT[na]), heikin = machi.reduce((a, b) => a + b) / 4;
      const zen = S.map(([na]) => owari[na] - kitaT[na]), zenH = zen.reduce((a, b) => a + b) / 4;
      const T = 15, X = v => 30 + v / T * 420;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      log.forEach(([na, hh, oo]) => g.append(box(X(hh), 40, X(oo) - X(hh) - 2, 30, COL[na]), txt((X(hh) + X(oo)) / 2, 60, na, 'm s')));
      for (let i = 0; i <= T; i += 3) g.append(line(X(i), 72, X(i), 78, 'ln'), txt(X(i), 90, String(i), 'm s g'));
      S.forEach(([na, k], i) => { const y = 106 + i * 16;
        g.append(txt(20, y, na + t('wa') + k + t('ni') + t('kita2') + '　' + t('machi') + (hajime[na] - k) + '　' + t('zen') + (owari[na] - k), 's' + (hajime[na] - k > 6 ? ' r' : ''))); });
      g.append(txt(20, 32, t('jikan'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('houshiki'), t(m)), rd(t('machiH'), heikin.toFixed(2)), rd(t('zenH'), zenH.toFixed(2), zenH > 7 ? 'bad' : 'ok')),
        msg(t('s_' + m)));
      view.dataset.v = [m, heikin.toFixed(2)].join(); if (!u) return;
      if (m === 'rr') api.done(0); if (mita.size >= 3) api.done(1);
    }
    draw();
  });

  add('slice', (el, t, api) => {
    let q = 10, u = 0; const view = h('div');
    el.append(slider(t('slice'), 1, 100, 1, 10, v => v + ' ms', v => { q = +v; u = 1; draw(); }).el, view);
    function draw() {
      const SW = 0.005, N = 20;  /* 切り替えに5マイクロ秒、20個の仕事 */
      const muda = SW / (q + SW) * 100, matsu = (N - 1) * q;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.max(3, v / 100 * 300);
      g.append(txt(20, 34, t('muda'), 's'), box(160, 20, W(muda * 40), 24, muda > 10 ? 'bxr' : 'bxa'), txt(168 + W(muda * 40), 38, muda.toFixed(1) + '%', 's'),
        txt(20, 80, t('matsu'), 's'), box(160, 66, W(matsu / 20), 24, matsu > 1000 ? 'bxr' : 'bxa'), txt(168 + W(matsu / 20), 84, Math.round(matsu) + ' ms', 's'),
        txt(20, 118, t('setsumei'), 's'), txt(20, 138, t('setsumei2'), 's'), txt(20, 164, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('slice'), q + ' ms'), rd(t('muda'), muda.toFixed(1) + '%', muda > 10 ? 'bad' : 'ok'), rd(t('matsu'), Math.round(matsu) + ' ms', matsu > 1000 ? 'bad' : 'ok')),
        msg(t(q <= 3 ? 's_mijikai' : q >= 50 ? 's_nagai' : 's_chuu')));
      view.dataset.v = [q, muda.toFixed(1)].join(); if (!u) return;
      if (q <= 2) api.done(0); if (q >= 80) api.done(1);
    }
    draw();
  });

  add('vruntime', (el, t, api) => {
    let w2 = 1, u = 0; const view = h('div');
    el.append(slider(t('omomi'), 1, 8, 1, 1, v => '×' + v, v => { w2 = +v; u = 1; draw(); }).el, view);
    function draw() {
      const N = 24, w = [1, w2], kai = [0, 0], seq = [];
      { const vv = [0, 0]; for (let i = 0; i < N; i++) { const sel = vv[0] <= vv[1] ? 0 : 1; vv[sel] += 1 / w[sel]; kai[sel]++; seq.push(sel); } }
      const wari = kai[1] / N * 100;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 取り分の帯 */
      seq.forEach((sel, i) => { const xx = 20 + i * 18; g.append(box(xx, 40, 16, 30, sel ? 'bxb' : 'bxa'), txt(xx + 8, 60, sel ? 'B' : 'A', 'm s')); });
      g.append(txt(20, 32, t('jun'), 's'),
        txt(20, 98, 'A（' + t('omomi') + ' ×1）：' + kai[0] + t('kai'), 's ac'),
        txt(20, 120, 'B（' + t('omomi') + ' ×' + w2 + '）：' + kai[1] + t('kai'), 's bl'),
        txt(20, 150, t('setsumei'), 's'), txt(20, 170, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('omomi'), '×' + w2), rd(t('toribun'), Math.round(wari) + '%', wari > 60 ? 'bad' : 'ok'), rd(t('hiritsu'), '1 : ' + w2)),
        msg(t(w2 === 1 ? 's_onaji' : w2 >= 6 ? 's_ooi' : 's_chuu')));
      view.dataset.v = [w2, kai[0], kai[1]].join(); if (!u) return;
      if (w2 >= 6) api.done(0); if (w2 === 1) api.done(1);
    }
    draw();
  });
})();
