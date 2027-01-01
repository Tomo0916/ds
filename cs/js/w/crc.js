/* 講座「割り算のあまりで、こわれたことに気づく」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  const DATA = '1101011011', GEN = '10011', R = GEN.length - 1;
  const steps = (bits) => {
    const w = (bits + '0'.repeat(R)).split(''), out = [{ w: w.join(''), at: -1 }];
    for (let i = 0; i < bits.length; i++) {
      if (w[i] === '1') {
        for (let j = 0; j < GEN.length; j++) w[i + j] = String(+w[i + j] ^ +GEN[j]);
        out.push({ w: w.join(''), at: i });
      }
    }
    return out;
  };
  const rem = bits => { const s = steps(bits); return s[s.length - 1].w.slice(-R); };

  add('warizan', (el, t, api) => {
    const S = steps(DATA);
    let k = 0, u = 0; const view = h('div');
    el.append(slider(t('dan'), 0, S.length - 1, 1, 0, v => v + ' / ' + (S.length - 1), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const cur = S[k], owari = k === S.length - 1;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria') });
      const X = 40, CW = 28;
      g.append(txt(20, 20, t('jiku'), 's'));
      const row = (y, str, from, cls) => { for (let i = 0; i < str.length; i++) g.append(txt(X + i * CW, y, str[i], 'm s' + (from >= 0 && i >= from && i < from + GEN.length ? ' ac' : cls || ''))); };
      g.append(txt(20, 44, t('moto'), 's g'));
      row(62, S[0].w, -1, ' g');
      g.append(txt(20, 88, t('ima'), 's g'));
      row(106, cur.w, -1, '');
      if (!owari) {
        const nx = S[k + 1].at;
        g.append(txt(20, 130, t('tsugi'), 's ac'));
        for (let j = 0; j < GEN.length; j++) g.append(txt(X + (nx + j) * CW, 148, GEN[j], 'm s ac'));
        g.append(line(X + nx * CW - 12, 156, X + (nx + GEN.length - 1) * CW + 12, 156, 'lna'));
      } else {
        g.append(txt(20, 130, t('amari') + '：' + cur.w.slice(-R), 's ac'));
        g.append(txt(20, 152, t('okuru') + '：' + DATA + cur.w.slice(-R), 's'));
      }
      g.append(txt(20, 190, t(owari ? 'h_owari' : 'h_tochuu'), 's' + (owari ? ' ac' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('dan'), k + ' / ' + (S.length - 1)), rd(t('amari'), owari ? cur.w.slice(-R) : '—', owari ? 'ok' : '')),
        msg(t(owari ? 's_owari' : k === 0 ? 's_hajime' : 's_tochuu')));
      view.dataset.v = [k, owari].join(); if (!u) return;
      if (k > 0 && !owari) api.done(0); if (owari) api.done(1);
    }
    draw();
  });

  add('katamari', (el, t, api) => {
    const RB = [8, 16, 32];
    let len = 6, ri = 1, u = 0; const view = h('div');
    el.append(slider(t('nagasa'), 1, 40, 1, 6, v => v + ' ' + t('bit'), v => { len = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick(RB.map(x => [x, x + ' ' + t('bit')]), 16, v => { ri = RB.indexOf(+v); u = 1; draw(); }).el), view);
    function draw() {
      const r = RB[ri], kakujitsu = len <= r, miss = Math.pow(2, -r);
      const g = svg(480, 192, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 20, t('jiku2'), 's'));
      const X = 150, U = 320 / 48;
      g.append(txt(20, 56, t('kensa'), 's g'), box(X, 42, Math.max(4, U * r), 22, 'bxb', 3),
        txt(X + U * r + 10, 58, r + ' ' + t('bit'), 's'));
      g.append(txt(20, 96, t('baketa'), 's g'), box(X, 82, Math.max(4, U * len), 22, 'bxr', 3),
        txt(X + U * len + 10, 98, len + ' ' + t('bit'), 's'));
      g.append(txt(20, 130, t('kekka') + '：' + t(kakujitsu ? 'k_kanarazu' : 'k_kakuritsu'), 's' + (kakujitsu ? ' ac' : ' r')));
      if (!kakujitsu) g.append(txt(20, 152, t('minogasu') + '：' + miss.toExponential(1) + '（' + t('yaku') + ' 1/' + Math.pow(2, r).toLocaleString() + '）', 's g'));
      else g.append(txt(20, 152, t('riyuu'), 's g'));
      g.append(txt(20, 186, t(kakujitsu ? 'h_anshin' : 'h_nokoru'), 's' + (kakujitsu ? ' g' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nagasa'), len + ' ' + t('bit')), rd(t('kekka'), t(kakujitsu ? 'k_kanarazu' : 'k_kakuritsu'), kakujitsu ? 'ok' : 'bad')),
        msg(t(kakujitsu ? 's2_kanarazu' : 's2_kakuritsu')));
      view.dataset.v = [len, r, kakujitsu].join(); if (!u) return;
      if (!kakujitsu) api.done(0); else api.done(1);
    }
    draw();
  });

  add('kaizan', (el, t, api) => {
    const K = ['jiko', 'kakikae', 'tsukenaosu'];
    let k = 'jiko', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('x_' + x)]), 'jiko', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const moto = DATA, a0 = rem(DATA);
      const kae = '1101011111';
      const body = k === 'jiko' ? '1101011010' : kae;
      const tsuke = k === 'tsukenaosu' ? rem(kae) : a0;
      const check = rem(body + tsuke) === '0'.repeat(R) ? false : true;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 20, t('jiku3'), 's'));
      const rows = [[t('okutta'), moto + a0, 'bxs'], [t('tsuita'), body + tsuke, check ? 'bxr' : 'bxg']];
      rows.forEach((r, i) => {
        const y = 40 + i * 42;
        g.append(txt(20, y + 14, r[0], 's g'), box(120, y, 340, 22, r[2], 3), txt(290, y + 16, r[1], 'm s'));
      });
      g.append(txt(20, 140, t('waru') + '：' + rem(body + tsuke), 's' + (check ? ' r' : ' ac')),
        txt(20, 164, t('kizuku') + '：' + t(check ? 'n_hai' : 'n_iie'), 's' + (check ? ' ac' : ' r')),
        txt(20, 190, t(check ? 'h_mieru' : 'h_mienai'), 's' + (check ? ' g' : ' r')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('x_' + k), t(check ? 'n_hai' : 'n_iie'), check ? 'ok' : 'bad')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, check].join(); if (!u) return;
      if (!check) api.done(0); else api.done(1);
    }
    draw();
  });
})();
