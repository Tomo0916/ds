/* 講座「アプリは、自分では何もできない」：ユーザモードとシステムコール */
(() => {
  const { add, h, svg, txt, box, line, arrow, btn, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('privinst', (el, t, api) => {
    const INST = [['tasu', 0], ['yomu', 0], ['kinshi', 1], ['page', 1], ['io', 1]];
    let mode = 'user', sel = 0, u = 0; const view = h('div'), reigai = { v: false }, kakunin = new Set();
    el.append(h('div', { class: 'row' }, pick([['user', t('user')], ['kernel', t('kernel')]], mode, v => { mode = v; u = 1; draw(); }).el),
      h('div', { class: 'row' }, ...INST.map(([n], i) => btn(t(n), () => { sel = i; u = 1; kakunin.add(n); draw(); }))), view);
    function draw() {
      const [na, tokken] = INST[sel], dame = tokken && mode === 'user';
      if (dame) reigai.v = true;
      const g = svg(480, 150, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(30, 20, 180, 50, mode === 'user' ? 'bxa' : 'bx'), txt(120, 42, t('user'), 'm b' + (mode === 'user' ? ' ac' : ' g')), txt(120, 60, t('apuri'), 'm s'),
        box(270, 20, 180, 50, mode === 'kernel' ? 'bxa' : 'bx'), txt(360, 42, t('kernel'), 'm b' + (mode === 'kernel' ? ' ac' : ' g')), txt(360, 60, t('os'), 'm s'),
        txt(240, 100, t('inst') + '：' + t(na), 'm b'),
        txt(240, 126, dame ? t('reigai') : t('jikkou'), 'm b ' + (dame ? 'r' : 'ac')),
        txt(240, 16, tokken ? t('tokken') : t('futsuu'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ima'), t(mode)), rd(t('inst'), t(na)), rd(t('kekka'), dame ? t('reigai') : t('jikkou'), dame ? 'bad' : 'ok')),
        msg(t(dame ? 's_dame' : tokken ? 's_kernel_ok' : 's_futsuu')));
      view.dataset.v = [mode, na, dame ? 'x' : 'o'].join(); if (!u) return;
      if (reigai.v) api.done(0); if (kakunin.size >= 4) api.done(1);
    }
    draw();
  });

  add('syscall', (el, t, api) => {
    const STEP = ['s0', 's1', 's2', 's3', 's4', 's5'];
    let i = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, btn(t('tsugi'), () => { i = Math.min(5, i + 1); u = 1; draw(); }), btn(t('modoru'), () => { i = 0; u = 1; draw(); })), view);
    function draw() {
      const kernel = i >= 2 && i <= 4;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(box(20, 24, 170, 100, kernel ? 'bx' : 'bxa'), txt(105, 44, t('user'), 'm b' + (kernel ? ' g' : ' ac')),
        box(290, 24, 170, 100, kernel ? 'bxa' : 'bx'), txt(375, 44, t('kernel'), 'm b' + (kernel ? ' ac' : ' g')),
        line(240, 10, 240, 140, 'lnr', { style: 'stroke-dasharray:4 4' }), txt(240, 154, t('sakai'), 'm s r'));
      const you = [[105, 70], [190, 86], [290, 86], [375, 70], [290, 106], [190, 106]][i];
      g.append(box(you[0] - 9, you[1] - 9, 18, 18, 'bxa'), txt(you[0], you[1] + 5, '●', 'm s ac'));
      if (i >= 1 && i <= 2) g.append(arrow(196, 86, 284, 86, 'lna'));
      if (i >= 4) g.append(arrow(284, 106, 196, 106, 'lna'));
      g.append(txt(240, 170, '', 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dankai'), (i + 1) + '/6'), rd(t('ima'), t(kernel ? 'kernel' : 'user'), kernel ? 'ok' : ''), rd(t('nani'), t(STEP[i] + 'n'))),
        msg(t('s_' + i)));
      view.dataset.v = [i, kernel ? 'k' : 'u'].join(); if (!u) return;
      if (i === 5) api.done(0); if (i === 2) api.done(1);
    }
    draw();
  });

  add('sysbatch', (el, t, api) => {
    const TAN = [1, 8, 64, 512, 4096, 65536]; let k = 0, u = 0; const view = h('div');
    const ZEN = 1048576, KIRI = 600, TEN = 0.3;
    el.append(slider(t('tanni'), 0, 5, 1, 0, x => TAN[+x].toLocaleString('ja-JP') + ' B', x => { k = +x; u = 1; draw(); }).el, view);
    function draw() {
      const tan = TAN[k], kaisuu = ZEN / tan, kiri = kaisuu * KIRI / 1e6, kaku = ZEN * TEN / 1e6, muda = kiri / (kiri + kaku) * 100;
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = v => Math.min(380, Math.log10(v + 1) / Math.log10(700) * 380);
      g.append(txt(30, 38, t('kirikae'), 's'), box(30, 46, W(kiri) || 2, 22, 'bxr'), txt(30 + (W(kiri) || 2) + 6, 62, kiri.toFixed(1) + ' ms', 's r'),
        txt(30, 92, t('kaku'), 's'), box(30, 100, W(kaku) || 2, 22, 'bxa'), txt(30 + (W(kaku) || 2) + 6, 116, kaku.toFixed(1) + ' ms', 's ac'),
        txt(30, 16, t('nagasa'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaisuu'), Math.round(kaisuu).toLocaleString('ja-JP') + t('kai')), rd(t('kirikae'), kiri.toFixed(1) + ' ms', kiri > 1 ? 'bad' : 'ok'), rd(t('muda'), muda.toFixed(0) + '%', muda > 50 ? 'bad' : 'ok')),
        msg(t(tan === 1 ? 's_1' : muda < 50 ? 's_ii' : 's_mada')));
      view.dataset.v = [tan, Math.round(kiri)].join(); if (!u) return;
      if (muda < 50) api.done(0); if (tan === 1) api.done(1);
    }
    draw();
  });
})();
