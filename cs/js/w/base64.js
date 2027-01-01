/* 講座「バイトを、文字だけで運ぶ」 */
(() => {
  const { add, h, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const HYO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  add('kumikae', (el, t, api) => {
    const S = { man: [0x4d, 0x61, 0x6e], a: [0xe3, 0x81, 0x82], zero: [0x00, 0x00, 0x00], max: [0xff, 0xff, 0xff] };
    const K = ['man', 'a', 'zero', 'max'];
    let k = 'man', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('d_' + x)]), 'man', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const b = S[k], n = (b[0] << 16) | (b[1] << 8) | b[2];
      const bits = n.toString(2).padStart(24, '0');
      const six = [0, 1, 2, 3].map(i => (n >> (18 - 6 * i)) & 63);
      const g = svg(480, 212, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      const X = 24, W = 432, bw = W / 24;
      [0, 1, 2].forEach(i => g.append(box(X + bw * 8 * i + 1, 30, bw * 8 - 2, 20, 'bxb', 3),
        txt(X + bw * 8 * i + bw * 4, 44, b[i].toString(16).padStart(2, '0').toUpperCase(), 'm s')));
      txt(20, 0, '', 's');
      g.append(txt(20, 64, t('byte3'), 's g'));
      for (let i = 0; i < 24; i++) g.append(txt(X + bw * i + bw / 2, 86, bits[i], 'm s' + (Math.floor(i / 6) % 2 ? ' g' : '')));
      [0, 1, 2, 3].forEach(i => {
        const x = X + bw * 6 * i;
        g.append(box(x + 1, 96, bw * 6 - 2, 20, 'bxa', 3), txt(x + bw * 3, 110, String(six[i]), 'm s'),
          line(x + bw * 3, 120, x + bw * 3, 130, 'lns'),
          box(x + bw * 3 - 16, 132, 32, 22, 'bxg', 3), txt(x + bw * 3, 148, HYO[six[i]], 'm'));
      });
      g.append(txt(20, 174, t('moji4'), 's g'), txt(20, 196, t('deki') + '　' + six.map(v => HYO[v]).join(''), 's ac'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('nama'), b.map(v => v.toString(16).padStart(2, '0').toUpperCase()).join(' ')), rd(t('kekka'), six.map(v => HYO[v]).join(''), 'ok')),
        msg(t('s_' + k)));
      view.dataset.v = [k, six.join()].join(); if (!u) return;
      if (k === 'zero') api.done(0); if (k === 'max') api.done(1);
    }
    draw();
  });

  add('amari', (el, t, api) => {
    let n = 3, u = 0; const view = h('div');
    el.append(slider(t('baito'), 1, 12, 1, 3, v => v + ' ' + t('b'), v => { n = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kumi = Math.ceil(n / 3), moji = kumi * 4, pad = (3 - n % 3) % 3, hiritsu = moji / n;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const X = 24, bw = 432 / 48;
      for (let i = 0; i < n; i++) g.append(box(X + bw * 3 * i + 1, 28, bw * 3 - 2, 18, 'bxb', 2));
      g.append(txt(20, 60, t('nyuuryoku') + '　' + n + ' ' + t('b'), 's g'));
      for (let i = 0; i < moji; i++) {
        const honmono = i < moji - pad;
        g.append(box(X + bw * 2.2 * i + 1, 74, bw * 2.2 - 2, 18, honmono ? 'bxa' : 'bxs', 2));
        if (!honmono) g.append(txt(X + bw * 2.2 * i + bw * 1.1, 88, '=', 'm s g'));
      }
      g.append(txt(20, 106, t('shutsuryoku') + '　' + moji + ' ' + t('m') + (pad ? '（' + t('ume') + ' ' + pad + '）' : ''), 's g'));
      const bx = 160, bw2 = 280;
      g.append(box(bx, 120, bw2 * Math.min(hiritsu, 4) / 4, 18, hiritsu > 2 ? 'bxr' : hiritsu > 1.5 ? 'bxa' : 'bxg', 3),
        txt(20, 134, t('fueru'), 's g'), txt(470, 134, hiritsu.toFixed(2) + ' ' + t('bai'), 's e'));
      const lx = bx + bw2 * (4 / 3) / 4;
      g.append(line(lx, 116, lx, 146, 'lns dash'), txt(lx, 160, '1.33', 'm s g'));
      g.append(txt(20, 190, t(n % 3 === 0 ? 'h_pittari' : 'h_amaru'), 's' + (n % 3 ? ' ac' : ' g')));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('shutsuryoku'), moji + ' ' + t('m')), rd(t('fueru'), hiritsu.toFixed(2) + ' ' + t('bai'), hiritsu > 2 ? 'bad' : 'ok')),
        msg(t(n % 3 === 0 ? 's2_pittari' : n <= 2 ? 's2_chiisai' : 's2_amaru')));
      view.dataset.v = [n, moji, pad].join(); if (!u) return;
      if (n % 3 && n <= 2) api.done(0); if (n >= 9 && n % 3 === 0) api.done(1);
    }
    draw();
  });

  add('urlanzen', (el, t, api) => {
    const BY = [0x3e, 0x3f, 0xbe, 0xff];
    let k = 'hyoujun', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['hyoujun', t('k_hyoujun')], ['url', t('k_url')]], 'hyoujun', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const std = 'Pj++/w==', safe = 'Pj--_w', moji = (k === 'url' ? safe : std).split('');
      const NG = { '+': 1, '/': 1, '=': 1 };
      const warui = moji.filter(c => NG[c]).length;
      const g = svg(480, 196, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      g.append(txt(20, 42, t('moto') + '　' + BY.map(v => v.toString(16).toUpperCase()).join(' '), 's g'));
      moji.forEach((c, i) => {
        const x = 24 + 40 * i, ng = !!NG[c];
        g.append(box(x, 56, 34, 28, ng ? 'bxr' : 'bxg', 3), txt(x + 17, 76, c, 'm'));
        if (ng) g.append(txt(x + 17, 98, t('abunai'), 'm s r'));
      });
      g.append(txt(20, 124, t('kigou') + '　' + warui + ' ' + t('ko'), 's' + (warui ? ' r' : ' g')));
      [['+', '-'], ['/', '_'], ['=', t('nashi')]].forEach((r, i) => {
        const y = 144 + i * 18;
        g.append(txt(24, y, r[0], 's' + (k === 'url' ? ' g' : ' r')), txt(48, y, '→', 's g'), txt(72, y, r[1], 's' + (k === 'url' ? ' ac' : ' g')),
          txt(120, y, t('r_' + i), 's g'));
      });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kekka2'), k === 'url' ? safe : std), rd(t('kigou'), warui + ' ' + t('ko'), warui ? 'bad' : 'ok')),
        msg(t('s3_' + k)));
      view.dataset.v = [k, warui].join(); if (!u) return;
      if (k === 'url') api.done(0); else api.done(1);
    }
    draw();
  });
})();
