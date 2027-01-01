/* 講座「空らんは、ゼロでも空文字でもない」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const NAME = ['あおい', 'いつき', 'うみ', 'えま', 'おと'], AGE = [22, 17, null, 30, null];

  add('mitsu', (el, t, api) => {
    const V = ['sin', 'gi', 'fu'];
    let a = 'sin', b = 'fu', op = 'and', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(V.map(x => [x, 'A = ' + t('v_' + x)]), 'sin', v => { a = v; u = 1; draw(); }).el),
      h('div', { class: 'row' }, pick(V.map(x => [x, 'B = ' + t('v_' + x)]), 'fu', v => { b = v; u = 1; draw(); }).el),
      h('div', { class: 'row' }, pick([['and', t('o_and')], ['or', t('o_or')], ['not', t('o_not')]], 'and', v => { op = v; u = 1; draw(); }).el), view);
    const A = { sin: 1, gi: 0, fu: null };
    const calc = (x, y) => op === 'not' ? (x === null ? null : x ? 0 : 1)
      : op === 'and' ? (x === 0 || y === 0 ? 0 : (x === null || y === null ? null : 1))
      : (x === 1 || y === 1 ? 1 : (x === null || y === null ? null : 0));
    const key = r => r === 1 ? 'sin' : r === 0 ? 'gi' : 'fu';
    function draw() {
      const r = calc(A[a], A[b]);
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 20, t('jiku'), 's'));
      if (op === 'not') {
        V.forEach((x, i) => {
          const y = 40 + i * 36, res = A[x] === null ? null : A[x] ? 0 : 1, on = x === a;
          g.append(txt(30, y + 22, t('v_' + x), 's' + (on ? ' ac' : ' g')),
            txt(120, y + 22, '→', 's g'),
            box(150, y, 120, 32, on ? 'bxa' : 'bxs', 4), txt(210, y + 21, t('v_' + key(res)), 'm s'));
        });
      } else {
        g.append(txt(20, 42, 'A ↓', 's g'));
        V.forEach((x, i) => g.append(txt(163 + i * 110, 42, t('v_' + x), 'm s g')));
        g.append(txt(273, 26, 'B →', 'm s g'));
        V.forEach((y0, j) => {
          const y = 52 + j * 42;
          g.append(txt(20, y + 22, t('v_' + y0), 's g'));
          V.forEach((x, i) => {
            const res = calc(A[y0], A[x]), on = y0 === a && x === b;
            g.append(box(110 + i * 110, y, 106, 32, on ? 'bxa' : 'bxs', 4),
              txt(163 + i * 110, y + 21, t('v_' + key(res)), 'm s'));
          });
        });
      }
      g.append(txt(20, 190, t('h_' + key(r)), 's' + (r === null ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kekka'), t('v_' + key(r)), r === null ? 'bad' : 'ok')),
        msg(t('s_' + key(r))));
      view.dataset.v = [a, b, op, key(r)].join(); if (!u) return;
      if (r === null) api.done(0); else api.done(1);
    }
    draw();
  });

  add('ochiru', (el, t, api) => {
    const C = ['ijou', 'denai', 'isnull', 'matawa'];
    let c = 'ijou', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(C.map(x => [x, t('c_' + x)]), 'ijou', v => { c = v; u = 1; draw(); }).el), view);
    const han = (age) => {
      if (c === 'isnull') return age === null ? 1 : 0;
      if (c === 'matawa') return age === null ? 1 : (age >= 20 ? 1 : 0);
      const base = age === null ? null : (age >= 20 ? 1 : 0);
      return c === 'ijou' ? base : (base === null ? null : (base ? 0 : 1));
    };
    const key = r => r === 1 ? 'sin' : r === 0 ? 'gi' : 'fu';
    function draw() {
      const res = AGE.map(han), tooru = res.filter(r => r === 1).length;
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      g.append(txt(30, 42, t('namae'), 's g'), txt(150, 42, t('nenrei'), 's g'), txt(250, 42, t('hantei'), 's g'), txt(380, 42, t('toori'), 's g'));
      NAME.forEach((nm, i) => {
        const y = 52 + i * 26, ok = res[i] === 1;
        g.append(box(20, y, 440, 22, ok ? 'bxg' : res[i] === null ? 'bxr' : 'bx', 3),
          txt(30, y + 16, nm, 's'), txt(150, y + 16, AGE[i] === null ? t('kara') : String(AGE[i]), 's' + (AGE[i] === null ? ' r' : '')),
          txt(250, y + 16, t('v_' + key(res[i])), 's'), txt(380, y + 16, ok ? t('hai') : t('iie'), 's' + (ok ? ' ac' : ' g')));
      });
      g.append(txt(20, 196, t('h_kazu').replace('N', tooru), 's ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jouken'), t('c_' + c)), rd(t('toorukazu'), tooru + ' ' + t('nin'))),
        msg(t('s2_' + c)));
      view.dataset.v = [c, tooru].join(); if (!u) return;
      if (c === 'denai') api.done(0); if (c === 'matawa') api.done(1);
    }
    draw();
  });

  add('shuukei', (el, t, api) => {
    const K = ['cntall', 'cntcol', 'sum', 'avg'];
    let k = 'cntall', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('f_' + x)]), 'cntall', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const aru = AGE.filter(a => a !== null), gou = aru.reduce((p, q) => p + q, 0);
      const hon = k === 'cntall' ? AGE.length : k === 'cntcol' ? aru.length : k === 'sum' ? gou : gou / aru.length;
      const zero = k === 'cntall' ? AGE.length : k === 'cntcol' ? AGE.length : k === 'sum' ? gou : gou / AGE.length;
      const chigau = Math.abs(hon - zero) > 1e-9;
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      const rows = [[t('honto'), hon, 'bxa'], [t('zeroto'), zero, 'bxs']];
      const mx = Math.max(hon, zero, 1);
      rows.forEach((r, i) => {
        const y = 44 + i * 42;
        g.append(txt(20, y + 14, r[0], 's g'), box(170, y, Math.max(3, 230 * r[1] / mx), 20, i === 0 ? 'bxa' : chigau ? 'bxr' : 'bxs', 3),
          txt(470, y + 14, (Math.round(r[1] * 100) / 100).toString(), 's e'));
      });
      g.append(txt(20, 150, t('shiki') + '：' + t('e_' + k), 's g'),
        txt(20, 180, t(chigau ? 'h_chigau' : 'h_onaji'), 's' + (chigau ? ' r' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('f_' + k), String(Math.round(hon * 100) / 100)), rd(t('zeroto'), String(Math.round(zero * 100) / 100), chigau ? 'bad' : 'ok')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, hon, zero].join(); if (!u) return;
      if (chigau) api.done(0); else api.done(1);
    }
    draw();
  });
})();
