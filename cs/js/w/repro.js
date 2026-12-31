/* 講座「同じ答えが、出てこない」：再現性 */
(() => {
  const { add, h, s, svg, txt, line, btn, pick, slider, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('repadd', (el, t, api) => {
    const r = rng(7), kazu = [1e9]; for (let i = 0; i < 2000; i++) kazu.push(r());
    const tashi = x => x.reduce((p, q) => p + q, 0);
    const wakete = (x, k) => { const n = Math.ceil(x.length / k), p = []; for (let i = 0; i < x.length; i += n) p.push(tashi(x.slice(i, i + n))); return tashi(p); };
    const kata = { jun: () => tashi(kazu), chiisai: () => tashi([...kazu].sort((a, b) => a - b)), ookii: () => tashi([...kazu].sort((a, b) => b - a)), yon: () => wakete(kazu, 4), hachi: () => wakete(kazu, 8) };
    const all = Object.keys(kata).map(k => kata[k]()), mn = Math.min(...all), mx = Math.max(...all);
    let mode = 'jun', mita = new Set(), u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['jun', t('jun')], ['chiisai', t('chiisai')], ['ookii', t('ookii')], ['yon', t('yon')], ['hachi', t('hachi')]], mode, v => { mode = v; u = 1; mita.add(v); draw(); }).el), view);
    function draw() {
      const v = kata[mode](), str = v.toFixed(9), base = mn.toFixed(9);
      let i = 0; while (i < str.length && str[i] === base[i]) i++;
      view.replaceChildren(h('p', { class: 'mono', style: 'font-size:1.3em;margin:.3em 0' }, h('span', {}, str.slice(0, i)), h('b', { style: 'color:var(--ng)' }, str.slice(i))),
        h('div', { class: 'read' }, rd(t('chigai'), (v - mn).toExponential(1), v === mn ? 'ok' : 'bad'), rd(t('haba'), (mx - mn).toExponential(1))),
        msg(t(mita.size >= 3 ? 's_chigau' : mode === 'jun' ? 's_jun' : 's_mite')));
      view.dataset.v = [mode, str].join(); if (!u) return;
      if (mita.size >= 3) api.done(0); if (mita.has('yon') || mita.has('hachi')) api.done(1);
    }
    draw();
  });

  add('repseed', (el, t, api) => {
    let kotei = 1, kai = 0, log = [], u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['1', t('kotei')], ['0', t('maikai')]], '1', v => { kotei = +v; log = []; u = 1; draw(); }).el,
      btn(t('ugokasu'), () => { u = 1; kai++; const r = rng(kotei ? 42 : 42 + kai * 977); log.push([0, 0, 0].map(() => Math.round(r() * 100)).join(', ')); if (log.length > 4) log.shift(); draw(); })), view);
    function draw() {
      const onaji = log.length > 1 && log.every(x => x === log[0]);
      view.replaceChildren(h('div', {}, ...log.map((x, i) => h('p', { class: 'mono', style: 'margin:.15em 0' }, t('kaime', { n: i + 1 }) + '  ' + x))),
        h('div', { class: 'read' }, rd(t('kaisuu'), log.length + t('kai')), rd(t('onaji'), t(log.length < 2 ? 'mada' : onaji ? 'zenbu' : 'chigau'), log.length < 2 ? '' : onaji ? 'ok' : 'bad')),
        msg(t(log.length < 2 ? 's_osu' : onaji ? 's_kotei' : 's_bara')));
      view.dataset.v = [kotei, log.length, onaji].join(); if (!u) return;
      if (!kotei && log.length >= 2 && !onaji) api.done(0); if (kotei && log.length >= 3 && onaji) api.done(1);
    }
    draw();
  });

  add('repthread', (el, t, api) => {
    let lock = 0, kai = 0, log = [], u = 0; const view = h('div'), N = 20;
    el.append(h('div', { class: 'row' }, pick([['0', t('nashi')], ['1', t('ari')]], '0', v => { lock = +v; log = []; u = 1; draw(); }).el,
      btn(t('ugokasu'), () => {
        u = 1; kai++; const r = rng(kai * 131 + 5);
        if (lock) log.push(N * 2);                  /* 錠前があれば、必ず40 */
        else { let c = 0; for (let i = 0; i < N * 2; i++) { const butsukaru = r() < .25; /* 読んだ直後に、相手が割りこむ確率 */
          if (!butsukaru) c++; }                    /* 割りこまれた回は、書きもどしで上書きされて消える */
          log.push(c); }
        if (log.length > 5) log.shift(); draw();
      })), view);
    function draw() {
      const onaji = log.length > 1 && log.every(x => x === log[0]);
      const g = svg(480, 90, { 'data-fit': 1, 'aria-label': t('aria') });
      log.forEach((v, i) => { const x = 30 + i * 90; g.append(s('rect', { x, y: 60 - v / 40 * 44, width: 54, height: Math.max(2, v / 40 * 44), class: v === 40 ? 'fg' : 'fr' }), txt(x + 27, 78, v, 'm s'), txt(x + 27, 54 - v / 40 * 44, t('kaime', { n: i + 1 }), 'm s')); });
      g.append(line(20, 60, 460, 60, 'ln'), txt(20, 16, t('tadashii'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kaisuu'), log.length + t('kai')), rd(t('onaji'), t(log.length < 2 ? 'mada' : onaji ? 'zenbu' : 'chigau'), log.length < 2 ? '' : onaji ? 'ok' : 'bad')),
        msg(t(log.length < 2 ? 's_osu' : lock ? 's_lock' : onaji ? 's_tamatama' : 's_bara2')));
      view.dataset.v = [lock, log.join('/')].join(); if (!u) return;
      if (!lock && log.length >= 3 && log.some(x => x !== 40)) api.done(0); if (lock && log.length >= 3 && onaji) api.done(1);
    }
    draw();
  });
})();
