/* 技術紹介「当たっているかより、どれくらい確かか」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const N = 400;
  const Z = (() => { const r = rng(23), out = [];
    const g = () => { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    for (let i = 0; i < N; i++) { const easy = r() < .65, m = easy ? 3.2 : .5, sd = easy ? .8 : 1.2;
      out.push([(m + g() * sd) * 3, g() * 3, g() * 3]); }
    return out; })();
  const P = T => Z.map(z => { const e = z.map(x => Math.exp(x / T)), s2 = e[0] + e[1] + e[2], p = e.map(x => x / s2);
    const k = p[0] >= p[1] && p[0] >= p[2] ? 0 : p[1] >= p[2] ? 1 : 2;
    return [p[k], k === 0 ? 1 : 0]; });
  const BINS = T => { const b = [0, 1, 2, 3, 4].map(() => ({ n: 0, acc: 0, conf: 0 })); let e = 0;
    P(T).forEach(([c, ok]) => { let i = Math.min(4, Math.floor((c - .5) / .1)); if (i < 0) i = 0; b[i].n++; b[i].acc += ok; b[i].conf += c; });
    b.forEach(x => { if (x.n) { x.acc /= x.n; x.conf /= x.n; e += x.n / N * Math.abs(x.acc - x.conf); } });
    return [b, e]; };

  add('shinraizu', (el, t, api) => {
    let T = 1, u = 0; const view = h('div');
    el.append(slider(t('ondo'), 1, 5, .5, 1, v => (+v).toFixed(1), v => { T = +v; u = 1; draw(); }).el, view);
    function draw() {
      const [b, e] = BINS(T);
      const g = svg(480, 210, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = i => 44 + i * 84, H = v => v * 120;
      g.append(txt(20, 24, t('jiku'), 's'), line(36, 160, 460, 160, 'ln'));
      b.forEach((x, i) => { if (!x.n) { g.append(txt(X(i) + 30, 152, '—', 'm s g')); return; }
        g.append(box(X(i), 160 - H(x.conf), 28, H(x.conf), 'bxs', 2), box(X(i) + 32, 160 - H(x.acc), 28, H(x.acc), x.acc < x.conf - .03 ? 'bxr' : 'bxg', 2),
          txt(X(i) + 14, 156 - H(x.conf), Math.round(x.conf * 100) + '', 'm s g'), txt(X(i) + 46, 156 - H(x.acc), Math.round(x.acc * 100) + '', 'm s'),
          txt(X(i) + 30, 176, (50 + i * 10) + '–' + (60 + i * 10) + '%', 'm s g'), txt(X(i) + 30, 192, x.n + t('ken'), 'm s g')); });
      g.append(txt(20, 208, t('ece') + '：' + (e * 100).toFixed(1) + ' %', 's' + (e > .05 ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ondo'), T.toFixed(1)), rd(t('ece'), (e * 100).toFixed(1) + ' %', e > .05 ? 'bad' : 'ok')),
        msg(t(T === 1 ? 's_t1' : e < .04 ? 's_yoi' : T > 3 ? 's_yowaki' : 's_tochuu')));
      view.dataset.v = [T, (e * 100).toFixed(1)].join(); if (!u) return;
      if (e < .04) api.done(0); if (T >= 4) api.done(1);
    }
    draw();
  });

  add('kikyaku', (el, t, api) => {
    let th = .5, u = 0; const view = h('div');
    el.append(slider(t('shikii'), .5, .99, .01, .5, v => Math.round(v * 100) + ' %', v => { th = +v; u = 1; draw(); }).el, view);
    function draw() {
      const p = P(2), a = p.filter(([c]) => c >= th);
      const cover = a.length / N, acc = a.length ? a.reduce((s2, [, ok]) => s2 + ok, 0) / a.length : 1;
      const machigai = Math.round(a.length * (1 - acc)), hito = N - a.length;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      const W = 420;
      g.append(txt(20, 24, t('jiku2'), 's'),
        box(30, 40, Math.max(2, W * cover), 30, 'bxb', 3), box(30 + W * cover, 40, Math.max(2, W * (1 - cover)), 30, 'bxs', 3),
        txt(34, 60, t('jidou') + ' ' + Math.round(cover * 100) + '%', 's'), txt(456, 60, t('hito') + ' ' + Math.round((1 - cover) * 100) + '%', 'e s g'));
      g.append(txt(20, 104, t('seitou') + '：' + (acc * 100).toFixed(1) + ' %', 's' + (acc > .97 ? ' ac' : ' r')),
        box(30, 116, Math.max(2, 420 * acc), 16, acc > .97 ? 'bxg' : 'bxr', 2),
        txt(20, 156, t('machigai') + '：' + machigai + t('ken') + '　' + t('hitoni') + '：' + hito + t('ken'), 's'),
        txt(20, 182, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('jidou'), Math.round(cover * 100) + ' %'), rd(t('seitou'), (acc * 100).toFixed(1) + ' %', acc > .97 ? 'ok' : 'bad'), rd(t('machigai'), machigai + t('ken'), machigai > 20 ? 'bad' : 'ok')),
        msg(t(th <= .5 ? 's_zenbu' : acc >= .96 ? 's_kibishii' : 's_chuukan')));
      view.dataset.v = [th.toFixed(2), Math.round(cover * 100), (acc * 100).toFixed(1)].join(); if (!u) return;
      if (acc >= .96) api.done(0); if (th >= .95) api.done(1);
    }
    draw();
  });

  add('unyou', (el, t, api) => {
    const HO = ['zenjidou', 'zenhito', 'wakeru'];
    let cur = 'zenjidou', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(HO.map(k => [k, t(k)]), 'zenjidou', v => { cur = v; u = 1; draw(); }).el), view);
    function draw() {
      const p = P(2);
      const HITO = .99; // 人が処理したときの正しさ
      let jidou, acc, hito;
      if (cur === 'zenjidou') { jidou = N; acc = p.reduce((s2, [, ok]) => s2 + ok, 0) / N; hito = 0; }
      else if (cur === 'zenhito') { jidou = 0; acc = HITO; hito = N; }
      else { const a = p.filter(([c]) => c >= .9); jidou = a.length; acc = a.reduce((s2, [, ok]) => s2 + ok, 0) / a.length; hito = N - a.length; }
      const tadashii = Math.round(jidou * acc + hito * HITO);
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku3'), 's'));
      [[t('jidou2'), jidou, 'bxb'], [t('hitode'), hito, 'bxa'], [t('tadashii'), tadashii, 'bxg']].forEach(([k, v, c], i) => {
        const y = 42 + i * 42;
        g.append(txt(20, y + 20, k, 's'), box(150, y, Math.max(2, v / N * 280), 26, c, 3), txt(156 + v / N * 280, y + 20, v + t('ken'), 's')); });
      g.append(txt(20, 184, t('machigai2') + '：' + (N - tadashii) + t('ken'), 's' + (N - tadashii > 20 ? ' r' : ' ac')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hitode'), hito + t('ken'), hito > 200 ? 'bad' : ''), rd(t('tadashii'), tadashii + ' / ' + N, tadashii >= 390 ? 'ok' : 'bad')),
        msg(t('s_' + cur)));
      view.dataset.v = [cur, jidou, tadashii].join(); if (!u) return;
      if (cur === 'zenhito') api.done(0); if (cur === 'wakeru') api.done(1);
    }
    draw();
  });
})();
