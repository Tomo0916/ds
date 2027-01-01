/* 技術紹介「落ちたときの、手がかりを残す」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick, btn, rng, arrow} = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);

  add('nokosu', (el, t, api) => {
    const D = { zenbu: [4e9, 1, 1, 1], mini: [2e6, 1, 1, 0], stack: [8e3, 1, 1, 0] };
    const WAKARU = ['doko', 'michi', 'atai'];
    let cur = 'mini', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(D).map(k => [k, t(k)]), 'mini', v => { cur = v; u = 1; draw(); }).el), view);
    function draw() {
      const v = D[cur], byte = v[0], byou = byte * 8 / 1e6;
      const ookisa = byte >= 1e9 ? (byte / 1e9) + ' GB' : byte >= 1e6 ? (byte / 1e6) + ' MB' : (byte / 1e3) + ' KB';
      const jikan = byou >= 3600 ? (byou / 3600).toFixed(1) + t('jikan2') : byou >= 1 ? Math.round(byou) + t('byou') : byou.toFixed(2) + t('byou');
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      const L = Math.max(4, Math.log10(byte / 1e3) / Math.log10(4e6) * 340);
      g.append(txt(20, 26, t('jiku'), 's'), box(20, 40, L, 22, cur === 'zenbu' ? 'bxr' : 'bxa', 3),
        txt(26 + L, 56, ookisa, 's'), txt(20, 84, t('okuru') + '：' + jikan, 's' + (byou > 60 ? ' r' : ' ac')));
      WAKARU.forEach((k, i) => { const y = 100 + i * 28;
        g.append(txt(24, y + 16, t(k), 's'), box(230, y, 48, 22, v[i + 1] ? 'bxg' : 'bxr', 4),
          txt(254, y + 16, v[i + 1] ? '○' : '×', 'm s' + (v[i + 1] ? ' ac' : ' r')),
          txt(296, y + 16, t(k + '_' + (v[i + 1] ? 'ok' : 'ng')), 's g')); });
      g.append(txt(20, 196, t('setsumei'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('ookisa'), ookisa, byte > 1e8 ? 'bad' : 'ok'), rd(t('okuru'), jikan, byou > 60 ? 'bad' : 'ok')), msg(t('s_' + cur)));
      view.dataset.v = [cur, ookisa].join(); if (!u) return;
      if (cur === 'zenbu') api.done(0); if (cur === 'stack') api.done(1);
    }
    draw();
  });

  add('symbol', (el, t, api) => {
    const ADDR = ['0x7ffd2a41', '0x7ffd2b08', '0x7ffd2c90'];
    const TADASHI = ['f_parse', 'f_load', 'f_main'], ZURE = ['f_draw', 'f_parse', 'f_main'];
    let hyou = 'nashi', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick([['nashi', t('nashi')], ['tadashii', t('tadashii')], ['zure', t('zure')]], 'nashi', v => { hyou = v; u = 1; draw(); }).el), view);
    function draw() {
      const na = hyou === 'nashi', zu = hyou === 'zure';
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku2'), 's'));
      ADDR.forEach((a, i) => { const y = 42 + i * 36;
        g.append(txt(24, y + 17, a, 's g'), arrow(150, y + 12, 176, y + 12, 'arr'),
          box(190, y, 150, 26, na ? 'bxs' : zu ? 'bxr' : 'bxg', 4),
          txt(265, y + 17, na ? t('fumei') : (zu ? ZURE : TADASHI)[i] + '()', 'm s' + (zu ? ' r' : '')),
          txt(352, y + 17, t(na ? 'yomenai' : zu ? 'ayashii' : 'yomeru'), 's' + (na || zu ? ' r' : ' g'))); });
      g.append(txt(20, 170, t('h_' + hyou), 's' + (na || zu ? ' r' : ' ac')), txt(20, 188, t('setsumei2'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('hyou'), t(hyou)), rd(t('yomeruka'), t(na ? 'iie' : zu ? 'ayashii' : 'hai'), na || zu ? 'bad' : 'ok')), msg(t('s_' + hyou)));
      view.dataset.v = [hyou].join(); if (!u) return;
      if (hyou === 'tadashii') api.done(0); if (hyou === 'zure') api.done(1);
    }
    draw();
  });

  add('matomeru', (el, t, api) => {
    const WRAP = ['throwError', 'assertFail'];
    const CAUSE = [['parseJson', 'readConfig', 'startUp'], ['decodeImage', 'loadThumb', 'showList'], ['freeBuffer', 'closeFile', 'onExit'], ['lookupUser', 'auth', 'onLogin'], ['drawCell', 'layout', 'onScroll'], ['sendPacket', 'retry', 'sync'], ['allocPool', 'resize', 'onRotate'], ['readDb', 'migrate', 'onUpdate']];
    const TAIL = ['main', 'runLoop', 'threadStart', 'dispatch', 'handleEvent', 'tick'];
    const REP = (() => { const r = rng(7), o = [];
      for (let i = 0; i < 1000; i++) { const c = Math.floor(r() * 8), st = [];
        if (r() < .4) st.push(WRAP[Math.floor(r() * 2)]);
        st.push(...CAUSE[c]);
        const n = 1 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) st.push(TAIL[Math.floor(r() * TAIL.length)]);
        o.push([c, st]); }
      return o; })();
    const KEY = { top1: st => st[0], top3: st => st.slice(0, 3).join('>'), zen: st => st.join('>'), skip: st => st.filter(f => WRAP.indexOf(f) < 0).slice(0, 3).join('>') };
    let cur = 'top1', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(Object.keys(KEY).map(k => [k, t(k)]), 'top1', v => { cur = v; u = 1; draw(); }).el), view);
    function draw() {
      const m = new Map();
      REP.forEach(([c, st]) => { const k = KEY[cur](st); if (!m.has(k)) m.set(k, []); m.get(k).push(c); });
      let bigN = 0, big = [];
      m.forEach(v => { if (v.length > bigN) { bigN = v.length; big = v; } });
      const mazari = new Set(big).size, chiri = new Map();
      m.forEach(v => new Set(v).forEach(c => chiri.set(c, (chiri.get(c) || 0) + 1)));
      const bara = Math.max(...chiri.values());
      const yoi = mazari === 1 && bara === 1;
      const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 26, t('jiku3'), 's'));
      [[t('kazu'), m.size + t('ko'), m.size > 50 || m.size < 8 ? 'r' : 'ac'],
       [t('mazari'), mazari + t('gen'), mazari > 1 ? 'r' : 'ac'],
       [t('bara'), bara + t('ko'), bara > 1 ? 'r' : 'ac']].forEach(([k, v, c], i) => { const y = 42 + i * 38;
        g.append(txt(24, y + 20, k, 's'), box(250, y, 120, 30, c === 'r' ? 'bxr' : 'bxg', 5), txt(310, y + 20, v, 'm s' + (c === 'r' ? ' r' : ' ac'))); });
      g.append(txt(20, 172, t('honto') + '：8' + t('gen'), 's g'), txt(20, 188, t('setsumei3'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kazu'), m.size + t('ko'), yoi ? 'ok' : 'bad'), rd(t('mazari'), mazari + t('gen'), mazari > 1 ? 'bad' : 'ok'), rd(t('bara'), bara + t('ko'), bara > 1 ? 'bad' : 'ok')),
        msg(t('s_' + cur)));
      view.dataset.v = [cur, m.size, mazari, bara].join(); if (!u) return;
      if (cur === 'zen') api.done(0); if (cur === 'skip') api.done(1);
    }
    draw();
  });
})();
