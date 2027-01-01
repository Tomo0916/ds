/* 技術紹介「パスワードを、預かるということ」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const HASH = ['a1b2', '7f3e', 'c904', '55da', 'e18b'];

  add('hyoubiki', (el, t, api) => {
    const PW = [['p1', 0], ['p2', 0], ['p3', 1], ['p4', 0], ['p5', 2]];
    let salt = 0, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['0', t('nashi')], ['1', t('ari')]], '0', v => { salt = +v; u = 1; draw(); }).el), view);
    function draw() {
      const val = PW.map(([k, g], i) => salt ? HASH[i] : HASH[g]);
      const onaji = {}; val.forEach(v => onaji[v] = (onaji[v] || 0) + 1);
      const ichido = salt ? 1 : Math.max(...Object.values(onaji));
      const g2 = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g2.append(txt(20, 24, t('jiku'), 's'));
      PW.forEach(([k], i) => { const y = 38 + i * 30;
        g2.append(txt(24, y + 17, t('user') + (i + 1), 's'), txt(96, y + 17, t(k), 's g'),
          box(220, y, 90, 24, onaji[val[i]] > 1 ? 'bxr' : 'bxg', 4), txt(265, y + 17, val[i], 'm s'),
          salt ? txt(330, y + 17, t('salt') + ' ' + (i + 1) + 'a9', 's g') : txt(330, y + 17, onaji[val[i]] > 1 ? t('kasanaru') : '', 's r')); });
      g2.append(txt(20, 196, t(salt ? 'h_ari' : 'h_nashi'), 's' + (salt ? ' ac' : ' r')));
      view.replaceChildren(g2, h('div', { class: 'read' }, rd(t('soruto'), t(salt ? 'ari' : 'nashi')), rd(t('ichido'), ichido + t('nin'), ichido > 1 ? 'bad' : 'ok')),
        msg(t(salt ? 's_ari' : 's_nashi')));
      view.dataset.v = [salt, ichido].join(); if (!u) return;
      if (!salt) api.done(0); if (salt) api.done(1);
    }
    draw();
  });

  add('osoi', (el, t, api) => {
    const H = [['md5', 164.1e9], ['sha', 21.98e9], ['bc5', 184000], ['bc12', 1438], ['scr', 7126]];
    const SH = [['suuji', 10], ['komoji', 26], ['eisuu', 62], ['kigou', 95]];
    let hi = 0, si = 2, len = 8, u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(H.map(([k]) => [k, t(k)]), 'md5', v => { hi = H.findIndex(x => x[0] === v); u = 1; draw(); }).el),
      h('div', { class: 'row' }, pick(SH.map(([k]) => [k, t(k)]), 'eisuu', v => { si = SH.findIndex(x => x[0] === v); u = 1; draw(); }).el),
      slider(t('nagasa'), 6, 16, 1, 8, v => v + t('moji'), v => { len = +v; u = 1; draw(); }).el, view);
    function draw() {
      const kumi = Math.pow(SH[si][1], len), byou = kumi / H[hi][1];
      const yomi = byou < 60 ? byou.toFixed(1) + t('byou') : byou < 3600 ? (byou / 60).toFixed(0) + t('fun') : byou < 86400 ? (byou / 3600).toFixed(1) + t('jikan') : byou < 31557600 ? (byou / 86400).toFixed(0) + t('nichi') : (byou / 31557600) > 1e9 ? (byou / 31557600).toExponential(1) + t('nen') : Math.round(byou / 31557600).toLocaleString() + t('nen');
      const anzen = byou > 31557600 * 100;
      const g = svg(480, 180, { 'data-fit': 1, 'aria-label': t('aria') });
      const L = Math.max(4, Math.min(420, Math.log10(Math.max(1, byou)) / 18 * 420));
      g.append(txt(20, 24, t('jiku2'), 's'),
        txt(24, 56, t('kumi') + '：' + kumi.toExponential(1), 's'),
        txt(24, 84, t('shikou') + '：' + H[hi][1].toLocaleString() + t('kaibyou'), 's'),
        box(24, 104, L, 26, anzen ? 'bxg' : 'bxr', 3), txt(30 + L, 122, yomi, 's' + (anzen ? ' ac' : ' r')),
        line(24, 144, 444, 144, 'ln'));
      [0, 3, 6, 9, 12].forEach((e, i) => { const x = 24 + e / 18 * 420; g.append(line(x, 140, x, 148, 'ln'), txt(x, 162, t(['ichibyou', 'juufun', 'juuni', 'juunen', 'oku'][i]), 'm s g')); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hou'), t(H[hi][0])), rd(t('jikan2'), yomi, anzen ? 'ok' : 'bad')),
        msg(t(byou < 3600 ? 's_hayai' : anzen ? 's_anzen' : 's_chuukan')));
      view.dataset.v = [H[hi][0], SH[si][0], len, yomi].join(); if (!u) return;
      if (byou < 3600) api.done(0); if (anzen) api.done(1);
    }
    draw();
  });

  add('cost', (el, t, api) => {
    let c = 12, u = 0; const view = h('div');
    el.append(slider(t('cost'), 6, 16, 1, 12, v => '2^' + v, v => { c = +v; u = 1; draw(); }).el, view);
    function draw() {
      const server = .25 * Math.pow(2, c - 12);          // サーバ側の1回の検証時間（秒）
      const rate = 184000 / Math.pow(2, c - 5);           // 攻撃側の毎秒の試行回数
      const kumi = Math.pow(62, 8), nen = kumi / rate / 31557600;
      const doujini = Math.floor(4 / server);             // 1コアで1秒あたりに捌けるログイン数（4倍並列とみなす）
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 24, t('jiku3'), 's'),
        txt(24, 54, t('kensho') + '：' + (server < 1 ? (server * 1000).toFixed(0) + t('ms') : server.toFixed(1) + t('byou')), 's' + (server > 1 ? ' r' : ' ac')),
        box(24, 64, Math.max(3, Math.min(420, server / 2 * 420)), 20, server > 1 ? 'bxr' : 'bxg', 3),
        txt(24, 112, t('sabaki') + '：' + doujini.toLocaleString() + t('kenbyou'), 's' + (doujini < 4 ? ' r' : '')),
        txt(24, 140, t('soutatari') + '：' + Math.round(nen).toLocaleString() + t('nen'), 's' + (nen > 100 ? ' ac' : ' r')),
        txt(24, 182, t(server > 1 ? 'h_omoi' : nen > 100 ? 'h_yoi' : 'h_karui'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kensho'), server < 1 ? (server * 1000).toFixed(0) + t('ms') : server.toFixed(1) + t('byou'), server > 1 ? 'bad' : 'ok'), rd(t('soutatari'), Math.round(nen).toLocaleString() + t('nen'), nen > 100 ? 'ok' : 'bad')),
        msg(t(server > 1 ? 's_omoi' : nen > 100 ? 's_yoi' : 's_karui')));
      view.dataset.v = [c, server.toFixed(3), Math.round(nen)].join(); if (!u) return;
      if (c <= 8) api.done(0); if (server > 1) api.done(1);
    }
    draw();
  });
})();
