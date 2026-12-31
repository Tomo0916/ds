/* 講座「順番を、守らない」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('ilp', (el, t, api) => {
    const RETSU = {
      kusari: [[1, []], [2, [1]], [3, [2]], [4, [3]], [5, [4]], [6, [5]], [7, [6]], [8, [7]]],
      mazari: [[1, []], [2, [1]], [3, [1]], [4, [2, 3]], [5, []], [6, [5]], [7, [4]], [8, [6, 7]]],
      dokuritsu: [[1, []], [2, []], [3, []], [4, []], [5, []], [6, []], [7, []], [8, []]],
    };
    let haba = 1, kind = 'mazari', u = 0; const view = h('div');
    const sched = (M, w) => { const owaru = {}, yotei = []; let nokori = M.slice(), c = 0;
      while (nokori.length && c < 40) { c++; const ok = nokori.filter(m => m[1].every(x => (owaru[x] || 99) < c)).slice(0, w);
        ok.forEach(m => { owaru[m[0]] = c; nokori = nokori.filter(x => x !== m); }); yotei.push(ok.map(m => m[0])); }
      return { c, yotei }; };
    el.append(h('div', { class: 'row' }, pick([['kusari', t('kusari')], ['mazari', t('mazari')], ['dokuritsu', t('dokuritsu')]], 'mazari', v => { kind = v; u = 1; draw(); }).el),
      slider(t('haba'), 1, 4, 1, 1, v => v + t('ko'), v => { haba = +v; u = 1; draw(); }).el, view);
    function draw() {
      const M = RETSU[kind], { c, yotei } = sched(M, haba), ipc = M.length / c;
      const fukasa = Math.max(...yotei.map(r => r.length), 1), YL = 30 + fukasa * 32 + 18;
      const g = svg(480, YL + 34, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = Math.min(50, 440 / Math.max(c, 1));
      yotei.forEach((row, i) => { const x = 30 + i * W;
        g.append(txt(x + W / 2, YL, String(i + 1), 'm s g'));
        row.forEach((n, j) => g.append(box(x + 2, 30 + j * 32, W - 6, 28, 'bxa'), txt(x + W / 2, 49 + j * 32, String(n), 'm s mono ac'))); });
      g.append(txt(30, 22, t('meirei'), 's'), txt(30, YL + 28, t('kurokku'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('haba'), haba + t('ko')), rd(t('kurokku'), c + t('kai')), rd(t('ipc'), ipc.toFixed(2), ipc >= 2 ? 'ok' : ipc < 1.2 ? 'bad' : '')),
        msg(t('s_' + kind + (haba === 1 ? '1' : haba >= 3 ? '4' : '2'))));
      view.dataset.v = [kind, haba, c].join(); if (!u) return;
      if (kind === 'kusari' && haba >= 4) api.done(0); if (kind === 'dokuritsu' && haba >= 4) api.done(1);
    }
    draw();
  });

  add('rename', (el, t, api) => {
    let on = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('off')], ['1', t('on')]], '0', v => { on = +v; u = 1; draw(); }).el), view);
    function draw() {
      /* i1: r1=a+b / i2: c=r1*2 / i3: r1=d+e / i4: f=r1-1 */
      const shuuryou = on ? [1, 2, 1, 2] : [1, 2, 3, 4];
      const c = Math.max(...shuuryou);
      const g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') });
      const M = [['i1', 'r1'], ['i2', 'r1'], ['i3', on ? 'p7' : 'r1'], ['i4', on ? 'p7' : 'r1']];
      M.forEach(([k, reg], i) => { const y = 34 + i * 38, x = 30 + (shuuryou[i] - 1) * 96;
        g.append(txt(24, y + 18, t(k), 's'), box(x + 40, y, 92, 28, i >= 2 && on ? 'bxa' : 'bx'),
          txt(x + 86, y + 19, t(k + 'c').replace('@', reg), 'm s mono' + (i >= 2 && on ? ' ac' : ''))); });
      g.append(txt(24, 22, t('meirei'), 's'), txt(30, 192, t(on ? 'z_on' : 'z_off'), 's' + (on ? ' g' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('namae'), t(on ? 'on' : 'off')), rd(t('kurokku'), c + t('kai'), on ? 'ok' : 'bad')),
        msg(t(on ? 's_on' : 's_off')));
      view.dataset.v = [on, c].join(); if (!u) return;
      if (on) api.done(0); if (!on) api.done(1);
    }
    draw();
  });

  add('rob', (el, t, api) => {
    const JUN = [2, 4, 1, 3];  /* 完了する順番 */
    let step = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, btn(t('susumu'), () => { step = Math.min(4, step + 1); u = 1; draw(); if (step >= 4) api.done(1); }, 'primary'),
      btn(t('modosu'), () => { step = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const kanryou = new Set(JUN.slice(0, step));
      let intai = 0; while (intai < 4 && kanryou.has(intai + 1)) intai++;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let i = 1; i <= 4; i++) { const x = 20 + (i - 1) * 112, k = kanryou.has(i), r = i <= intai;
        g.append(box(x, 40, 100, 36, r ? 'bxg' : k ? 'bxa' : 'bx'), txt(x + 50, 56, t('i' + i), 'm s'),
          txt(x + 50, 70, t(r ? 'intai' : k ? 'kanryou' : 'machi'), 'm s' + (r ? ' g' : k ? ' ac' : ' g'))); }
      const kj = JUN.slice(0, step).join(' → ') || t('mada');
      g.append(txt(20, 32, t('meirei'), 's'), line(20, 94, 460, 94, 'ln'),
        txt(20, 116, t('kanryoujun') + '：' + kj, 's ac'),
        txt(20, 140, t('intaijun') + '：' + (intai ? Array.from({ length: intai }, (_, i) => i + 1).join(' → ') : t('mada')), 's g'),
        txt(20, 170, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kanryou'), kanryou.size + t('ko')), rd(t('intai'), intai + t('ko'), intai === 4 ? 'ok' : '')),
        msg(t('s_' + step)));
      view.dataset.v = [step, intai].join(); if (!u) return;
      if (step >= 1 && intai === 0) api.done(0);
    }
    draw();
  });
})();
