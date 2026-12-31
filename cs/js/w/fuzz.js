/* 技術の紹介「でたらめに打ち込んで、壊す」 */
(() => {
  const { add, h, svg, txt, box, line, path, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const BYOU = 1e6;
  const jikan = (t, byou) => byou < 1 ? (byou * 1000).toFixed(1) + t('ms') : byou < 3600 ? byou.toFixed(1) + t('byou') : byou < 86400 * 365 ? (byou / 3600).toFixed(1) + t('jikan') : Math.round(byou / 31536000).toLocaleString() + t('nen');

  add('blindfuzz', (el, t, api) => {
    let n = 1, u = 0; const view = h('div');
    el.append(slider(t('jouken'), 1, 8, 1, 1, v => v + t('byte'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const toori = Math.pow(256, n), byou = toori / BYOU;
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      /* 入力の箱 */
      for (let i = 0; i < 8; i++) { const x = 20 + i * 56, atari = i < n;
        g.append(box(x, 36, 48, 34, atari ? 'bxa' : 'bx'), txt(x + 24, 58, atari ? t('kore') : '??', 'm s' + (atari ? ' ac' : ' g'))); }
      g.append(txt(20, 28, t('nyuuryoku'), 's'));
      /* 時間の棒（対数） */
      const w = Math.min(1, Math.log10(Math.max(byou, 1e-6)) / 13 + 0.46) * 420;
      g.append(box(20, 92, Math.max(3, w), 26, byou > 3600 ? 'bxr' : 'bxa'), txt(20, 84, t('kakaru'), 's'),
        txt(28 + Math.max(3, w), 110, jikan(t, byou), 's'), txt(20, 146, t('katei'), 's'), txt(20, 164, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jouken'), n + t('byte')), rd(t('toorisuu'), toori.toLocaleString()), rd(t('kakaru'), jikan(t, byou), byou > 3600 ? 'bad' : 'ok')),
        msg(t(n <= 2 ? 's_chiisai' : n <= 4 ? 's_chuu' : 's_ookii')));
      view.dataset.v = [n, Math.round(byou)].join(); if (!u) return;
      if (n >= 6) api.done(0); if (n <= 2) api.done(1);
    }
    draw();
  });

  add('covfuzz', (el, t, api) => {
    let dan = 0, u = 0; const DAN = 4, view = h('div');
    const susumu = () => { dan = Math.min(DAN, dan + 1); u = 1; draw(); if (dan >= 2) api.done(0); if (dan === DAN) api.done(1); };
    el.append(h('div', { class: 'row' }, btn(t('shiko'), susumu, 'primary'), btn(t('hajime'), () => { dan = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const kai = dan * 256, mekura = Math.pow(256, dan);
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let i = 0; i < DAN; i++) { const x = 20 + i * 92, tsuuka = i < dan;
        g.append(box(x, 40, 76, 38, tsuuka ? 'bxa' : 'bx'), txt(x + 38, 58, t('kan') + (i + 1), 'm s' + (tsuuka ? ' ac' : ' g')),
          txt(x + 38, 72, tsuuka ? t('toota') : t('madada'), 'm s' + (tsuuka ? ' ac' : ' g')));
        if (i) g.append(line(x - 16, 59, x - 2, 59, tsuuka ? 'lna' : 'lng')); }
      g.append(txt(20, 32, t('michi'), 's'),
        txt(20, 110, t('michibiki') + '：' + kai.toLocaleString() + t('kai'), 's ac'),
        txt(20, 132, t('mekura') + '：' + (dan ? mekura.toLocaleString() : '1') + t('kai'), 's r'),
        txt(20, 162, t('setsumei'), 's'), txt(20, 178, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('toota2'), dan + ' / ' + DAN), rd(t('michibiki'), kai.toLocaleString() + t('kai')), rd(t('mekura'), (dan ? mekura.toLocaleString() : '1') + t('kai'), dan >= 4 ? 'bad' : '')),
        msg(t(dan === 0 ? 's_zero' : dan < DAN ? 's_tochuu' : 's_kanryou')));
      view.dataset.v = [dan, kai].join();
    }
    draw();
  });

  add('sanitize', (el, t, api) => {
    let i = 3, on = 0, u = 0; const N = 5, view = h('div');
    el.append(slider(t('ichi'), 0, 9, 1, 3, v => v + t('banme'), v => { i = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick([['0', t('off')], ['1', t('on')]], '0', v => { on = +v; u = 1; draw(); }).el), view);
    function draw() {
      const soto = i >= N, kekka = !soto ? 'seijou' : on ? 'tomaru' : 'kigatsukanai';
      const g = svg(480, 170, { 'data-fit': 1, 'aria-label': t('aria') });
      for (let k = 0; k < 10; k++) { const x = 20 + k * 44, haikai = k >= N, ima = k === i;
        g.append(box(x, 40, 38, 32, ima ? (haikai ? 'bxr' : 'bxa') : haikai ? 'bxk' : 'bx'),
          txt(x + 19, 60, haikai ? (on ? '×' : '?') : String(k * 7), 'm s mono' + (ima ? (haikai ? ' r' : ' ac') : ' g'))); }
      g.append(txt(20, 32, t('hairetsu'), 's'), txt(20 + N * 44, 92, t('koko'), 's g'),
        line(20, 80, 20 + N * 44 - 6, 80, 'lna'), line(20 + N * 44, 80, 458, 80, 'lnr', { style: 'stroke-dasharray:4 3' }),
        box(20, 104, 440, 32, kekka === 'kigatsukanai' ? 'bxr' : kekka === 'tomaru' ? 'bxg' : 'bx'),
        txt(240, 125, t('k_' + kekka), 'm' + (kekka === 'kigatsukanai' ? ' r' : '')),
        txt(20, 158, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ichi'), i + t('banme')), rd(t('kenshutsu'), t(on ? 'on' : 'off')), rd(t('kekka'), t('k_' + kekka), kekka === 'kigatsukanai' ? 'bad' : kekka === 'tomaru' ? 'ok' : '')),
        msg(t('s_' + kekka)));
      view.dataset.v = [i, on, kekka].join(); if (!u) return;
      if (soto && !on) api.done(0); if (soto && on) api.done(1);
    }
    draw();
  });
})();
