/* 技術紹介「できたチップの、中を調べる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn, arrow} = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('kusari', (el, t, api) => {
    let bits = [0, 0, 0, 0], phase = 0, u = 0; const view = h('div');
    const naka = b => { const n = (b[0] * 8 + b[1] * 4 + b[2] * 2 + b[3] + 1) % 16; return [n >> 3 & 1, n >> 2 & 1, n >> 1 & 1, n & 1]; };
    const row = h('div', { class: 'row' });
    bits.forEach((_, i) => row.append(btn('F' + (i + 1), () => { if (phase) return; bits[i] ^= 1; u = 1; draw(); }, 'sm')));
    el.append(row, h('div', { class: 'row' },
      btn(t('ugokasu'), () => { if (phase === 0) { bits = naka(bits); phase = 1; u = 1; draw(); } }, 'sm'),
      btn(t('suidasu'), () => { if (phase === 1) { phase = 2; u = 1; draw(); } }, 'sm'),
      btn(t('yarinaosu'), () => { bits = [0, 0, 0, 0]; phase = 0; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku'), 's'), txt(14, 76, t('in'), 's'), txt(430, 76, t('out'), 's'));
      bits.forEach((b, i) => { const x = 64 + i * 88;
        g.append(box(x, 52, 64, 40, phase === 2 ? 'bxg' : phase ? 'bxa' : 'bxb', 5),
          txt(x + 32, 70, 'F' + (i + 1), 'm s'), txt(x + 32, 86, b + '', 'm s'));
        g.append(arrow(x + 66, 72, x + 84, 72, 'arr')); });
      g.append(arrow(40, 72, 60, 72, 'arr'),
        txt(20, 124, t('kai') + '：' + (phase === 0 ? t('okurikomi') : phase === 1 ? t('ichido') : t('yomidashi')), 's ac'),
        txt(20, 150, t('naiyou') + '：' + bits.join(' ') + '　（' + (bits[0]*8+bits[1]*4+bits[2]*2+bits[3]) + '）', 's'),
        txt(20, 176, t('setsumei'), 's'), txt(20, 196, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('naiyou'), bits.join('')), rd(t('kai'), phase === 0 ? t('okurikomi') : phase === 1 ? t('ichido') : t('yomidashi'))),
        msg(t(phase === 2 ? 's_yomi' : phase === 1 ? 's_ugoita' : 's_ireru')));
      view.dataset.v = [bits.join(''), phase].join(); if (!u) return;
      if (phase === 1) api.done(0); if (phase === 2) api.done(1);
    }
    draw();
  });

  add('ateru', (el, t, api) => {
    const KOSHOU = [['nashi', ''], ['out0', 'out0'], ['a1', 'a1']];
    let a = 0, b = 0, ko = 'nashi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(KOSHOU.map(([k]) => [k, t(k)]), 'nashi', v => { ko = v; u = 1; draw(); }).el),
      h('div', { class: 'row' }, btn('A', () => { a ^= 1; u = 1; draw(); }, 'sm'), btn('B', () => { b ^= 1; u = 1; draw(); }, 'sm')), view);
    function draw() {
      const seijou = a & b;
      const ko_a = ko === 'a1' ? 1 : a;
      const kekka = ko === 'out0' ? 0 : (ko_a & b);
      const chigau = kekka !== seijou;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku2'), 's'));
      g.append(txt(28, 62, 'A = ' + a + (ko === 'a1' ? ' → 1' : ''), 's' + (ko === 'a1' ? ' r' : '')), txt(28, 92, 'B = ' + b, 's'),
        line(104, 58, 150, 58, 'ln'), line(104, 88, 150, 88, 'ln'),
        box(150, 46, 96, 56, 'bxs', 6), txt(198, 80, 'AND', 'm s'),
        arrow(248, 74, 292, 74, 'arr'),
        box(292, 56, 120, 36, chigau ? 'bxr' : 'bxb', 5), txt(352, 79, t('deru') + ' = ' + kekka, 'm s'));
      g.append(txt(20, 130, t('seijou') + ' = ' + seijou + '　' + t('koshouji') + ' = ' + kekka, 's'),
        txt(20, 152, t(chigau ? 'kenshutsu' : ko === 'nashi' ? 'nashi2' : 'minogashi'), 's' + (chigau ? ' ac' : ' r')),
        txt(20, 178, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('pattern'), a + '' + b), rd(t('sa'), t(chigau ? 'ari' : 'nashi3'), chigau ? 'ok' : 'bad')),
        msg(t(ko === 'nashi' ? 's_nashi' : chigau ? 's_mieru' : 's_mienai')));
      view.dataset.v = [a, b, ko, kekka].join(); if (!u) return;
      if (chigau) api.done(0); if (ko !== 'nashi' && !chigau) api.done(1);
    }
    draw();
  });

  add('jikan', (el, t, api) => {
    const FF = 1000000, PAT = 2000, CLK = 50000000;
    let hon = 10, u = 0; const view = h('div');
    el.append(slider(t('hon'), 0, 3, 1, 1, v => [1, 10, 100, 1000][v] + t('ponn'), v => { hon = [1, 10, 100, 1000][+v]; u = 1; draw(); }).el, view);
    function draw() {
      const nagasa = FF / hon, byou = PAT * nagasa / CLK;
      const hyou = byou >= 1 ? byou.toFixed(1) + t('byou') : Math.round(byou * 1000) + t('ms');
      const hi = Math.floor(86400 / byou);
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku3'), 's'));
      const L = Math.max(4, 360 / Math.sqrt(hon));
      const n = Math.min(hon, 5);
      for (let i = 0; i < n; i++) { const y = 46 + i * 20;
        g.append(box(40, y, L, 12, 'bxb', 2)); }
      if (hon > 5) g.append(txt(40, 152, '…（' + t('zenbu') + hon + t('ponn') + '）', 's g'));
      g.append(txt(20, 178, t('ippon') + '：' + Math.round(nagasa).toLocaleString() + t('ko') + '　' + t('jikan') + '：' + hyou, 's' + (byou > 1 ? ' r' : ' ac')),
        txt(20, 196, t('ichinichi') + '：' + hi.toLocaleString() + t('kosuu'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ippon'), Math.round(nagasa).toLocaleString() + t('ko')), rd(t('jikan'), hyou, byou > 1 ? 'bad' : 'ok'), rd(t('ichinichi'), hi.toLocaleString() + t('kosuu'))),
        msg(t(hon === 1 ? 's_ippon' : hon >= 100 ? 's_ooi' : 's_chuukan')));
      view.dataset.v = [hon, hyou].join(); if (!u) return;
      if (hon === 1) api.done(0); if (hon >= 100) api.done(1);
    }
    draw();
  });
})();
