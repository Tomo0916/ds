/* 講座「ひとつの道を、だれに渡すか」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  // 同じ種から始めるので、何度動かしても同じ結果になる
  function hashiru(mode, N, p, slot) {
    let s = 12345;
    const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    const te = new Array(N).fill(false), machi = new Array(N).fill(0),
      tootta = new Array(N).fill(0), saiaku = new Array(N).fill(0);
    let tsugi = 0;
    for (let c = 1; c <= slot; c++) {
      for (let i = 0; i < N; i++) if (!te[i] && rnd() < p) { te[i] = true; machi[i] = 0; }
      for (let i = 0; i < N; i++) if (te[i]) { machi[i]++; if (machi[i] > saiaku[i]) saiaku[i] = machi[i]; }
      let katsu = -1;
      const shita = () => { for (let k = 0; k < N - 1; k++) { const i = (tsugi + k) % (N - 1) + 1; if (te[i]) { tsugi = i % (N - 1); return i; } } return te[0] ? 0 : -1; };
      if (mode === 'junban') { for (let k = 0; k < N; k++) { const i = (tsugi + k) % N; if (te[i]) { katsu = i; tsugi = (i + 1) % N; break; } } }
      else if (mode === 'mazeru' && c % 4 === 0) katsu = shita();
      else { for (let i = 0; i < N; i++) if (te[i]) { katsu = i; break; } }
      if (katsu >= 0) { tootta[katsu]++; te[katsu] = false; }
    }
    return { wari: tootta.map(v => v / slot), saiaku };
  }

  add('yuusen', (el, t, api) => {
    let p = 80, u = 0; const view = h('div');
    el.append(slider(t('te'), 20, 100, 5, 80, v => v + ' %', v => { p = +v; u = 1; draw(); }).el, view);
    function draw() {
      const N = 4, r = hashiru('kotei', N, p / 100, 4000), shita = r.wari[N - 1], katsu = r.saiaku[N - 1];
      const ue = r.wari[0];
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      for (let i = 0; i < N; i++) {
        const y = 30 + i * 34;
        g.append(txt(20, y + 14, t('ban').replace('N', String(i)) + (i === 0 ? '（' + t('isogi') + '）' : ''), 's g'),
          box(170, y, Math.max(2, 230 * r.wari[i]), 18, i === 0 ? 'bxa' : r.wari[i] < 0.02 ? 'bxr' : 'bxb', 3),
          txt(470, y + 14, (r.wari[i] * 100).toFixed(1) + ' %', 's e'));
      }
      g.append(txt(20, 184, t('ichiban') + '　' + katsu + ' ' + t('koma'), 's' + (katsu > 100 ? ' r' : ' g')),
        txt(20, 206, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('uewari'), (ue * 100).toFixed(1) + ' %', 'ok'), rd(t('shitawari'), (shita * 100).toFixed(1) + ' %', shita < 0.02 ? 'bad' : '')),
        msg(t(shita < 0.01 ? 's_uegari' : shita < 0.1 ? 's_katayori' : 's_mada')));
      view.dataset.v = [p, (shita * 100).toFixed(1), katsu].join(); if (!u) return;
      if (shita < 0.01) api.done(0); if (shita > 0.1) api.done(1);
    }
    draw();
  });

  add('junban', (el, t, api) => {
    let N = 4, u = 0; const view = h('div');
    el.append(slider(t('ninzuu'), 2, 8, 1, 4, v => v + ' ' + t('nin'), v => { N = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = hashiru('junban', N, 0.8, 4000), saiaku = Math.max(...r.saiaku), hitori = 1 / N;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const W = 440 / N, Y0 = 112, hi = v => Math.max(4, 80 * v * N / 1.3);
      g.append(txt(24, 44, t('byoudou'), 's g'), line(24, 50, 464, 50, 'lns dash'));
      for (let i = 0; i < N; i++) {
        const x = 24 + W * i, hh = hi(r.wari[i]);
        g.append(box(x + 1, Y0 - hh, W - 2, hh, 'bxg', 3),
          txt(x + W / 2, Y0 + 16, String(i), 'm s g'), txt(x + W / 2, Y0 + 34, (r.wari[i] * 100).toFixed(1) + '%', 'm s'));
      }
      g.append(line(24, Y0, 464, Y0, 'ln'));
      g.append(txt(20, 174, t('ichiban') + '　' + saiaku + ' ' + t('koma') + '　（' + t('ninzuu') + ' ' + N + '）', 's g'),
        txt(20, 194, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hitoriwari'), (hitori * 100).toFixed(1) + ' %', 'ok'), rd(t('ichiban'), saiaku + ' ' + t('koma'), 'ok')),
        msg(t(N <= 2 ? 's2_sukunai' : N >= 7 ? 's2_ooi' : 's2_futsuu')));
      view.dataset.v = [N, saiaku].join(); if (!u) return;
      if (N >= 7) api.done(0); if (N <= 2) api.done(1);
    }
    draw();
  });

  add('mazeru', (el, t, api) => {
    const K = ['kotei', 'junban', 'mazeru'];
    let k = 'kotei', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('m_' + x)]), 'kotei', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const N = 4, r = hashiru(k, N, 0.8, 4000);
      const isogi = r.saiaku[0], shita = r.saiaku[N - 1], wari = r.wari[N - 1];
      const ue = k === 'kotei';
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      const rows = [[t('r_isogi'), isogi + ' ' + t('koma'), isogi <= 2, Math.min(isogi, 16) / 16],
        [t('r_shita'), ue ? t('kagirinashi') : shita + ' ' + t('koma'), !ue, ue ? 1 : Math.min(shita, 16) / 16],
        [t('r_wari'), (wari * 100).toFixed(1) + ' %', wari > 0.05, wari / 0.25]];
      rows.forEach((r2, i) => {
        const y = 36 + i * 44;
        g.append(txt(20, y + 12, r2[0], 's g'), box(20, y + 20, Math.max(3, 300 * r2[3]), 20, r2[2] ? 'bxg' : 'bxr', 3),
          txt(470, y + 34, r2[1], 's e' + (r2[2] ? ' ac' : ' r')));
      });
      g.append(txt(20, 184, t('h_' + k), 's ac'), txt(20, 206, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('r_isogi'), isogi + ' ' + t('koma'), isogi <= 2 ? 'ok' : ''), rd(t('r_wari'), (wari * 100).toFixed(1) + ' %', wari > 0.05 ? 'ok' : 'bad')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, isogi, shita].join(); if (!u) return;
      if (k === 'junban') api.done(0); if (k === 'mazeru') api.done(1);
    }
    draw();
  });
})();
