/* 技術紹介「文字の流れに、合図を混ぜる」 */
(() => {
  const { add, h, s, svg, txt, box, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m);
  const IRO = ['#3b3b3b', '#d15b5b', '#5ba85b', '#a08a3a', '#5b7fd1', '#b05bb0', '#4fa0a0', '#d0d0d0'];

  add('hyouji', (el, t, api) => {
    const K = ['futsuu', 'kaigyou', 'kouta', 'iro', 'keshi'];
    let k = 'futsuu', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('r_' + x)]), 'futsuu', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const D = {
        futsuu: { byte: ['O', 'K'], gamen: [['OK', 7]], len: 2, mie: 2 },
        kaigyou: { byte: ['A', '<0a>', 'B'], gamen: [['A', 7], ['B', 7]], len: 3, mie: 2 },
        kouta: { byte: ['A', 'B', '<08>', 'C'], gamen: [['AC', 7]], len: 4, mie: 2 },
        iro: { byte: ['ESC', '[', '3', '1', 'm', 'N', 'G', 'ESC', '[', '0', 'm'], gamen: [['NG', 1]], len: 11, mie: 2 },
        keshi: { byte: ['ESC', '[', '2', 'J'], gamen: [], len: 4, mie: 0 }
      }[k];
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') });
      g.append(txt(20, 18, t('jiku'), 's'));
      g.append(txt(20, 42, t('okuru'), 's g'));
      let x = 20;
      D.byte.forEach(b => { const w = b.length > 2 ? 40 : 22, shiji = b === 'ESC' || b.startsWith('<') || (D.byte[0] === 'ESC' && b !== 'N' && b !== 'G');
        g.append(box(x, 50, w - 3, 24, shiji ? 'bxr' : 'bxb', 3), txt(x + (w - 3) / 2, 67, b, 'm s')); x += w; });
      g.append(txt(20, 98, t('gamen'), 's g'));
      g.append(s('rect', { x: 20, y: 106, width: 200, height: 52, rx: 4, style: 'fill:#151515;stroke:#8886' }));
      D.gamen.forEach((r, i) => g.append(s('text', { x: 30, y: 126 + i * 20, style: `fill:${IRO[r[1]]};font-size:15px;font-family:monospace` }, r[0])));
      if (!D.gamen.length) g.append(txt(120, 136, t('kara'), 'm s g'));
      g.append(txt(250, 124, t('baito') + '　' + D.len, 's g'), txt(250, 146, t('mieru2') + '　' + D.mie, 's ac'));
      g.append(txt(20, 178, t(k === 'futsuu' ? 'h_futsuu' : k === 'kaigyou' || k === 'kouta' ? 'h_seigyo' : 'h_esc'), 's' + (k === 'futsuu' ? ' g' : ' r')),
        txt(20, 196, t('memo'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('baito'), String(D.len)), rd(t('mieru2'), String(D.mie), D.len > D.mie ? 'bad' : 'ok')),
        msg(t('s_' + k)));
      view.dataset.v = [k, D.len].join(); if (!u) return;
      if (k === 'iro') api.done(0); if (k === 'kouta') api.done(1);
    }
    draw();
  });

  add('kumitate', (el, t, api) => {
    const SAIGO = [['m', 'f_m'], ['J', 'f_J'], ['K', 'f_K'], ['A', 'f_A']];
    let p1 = 31, saigo = 'm', u = 0; const view = h('div');
    el.append(slider(t('suuji'), 0, 47, 1, 31, v => String(v), v => { p1 = +v; u = 1; draw(); }).el,
      h('div', { class: 'row' }, pick(SAIGO.map(x => [x[0], t(x[1])]), 'm', v => { saigo = v; u = 1; draw(); }).el), view);
    function draw() {
      const retsu = ['ESC', '[', String(p1), saigo];
      let imi = '', col = 7;
      if (saigo === 'm') { if (p1 >= 30 && p1 <= 37) { imi = t('i_iro').replace('N', t('c_list').split('・')[p1 - 30]); col = p1 - 30; }
        else imi = t('i_sonota'); }
      else if (saigo === 'J') imi = p1 === 2 ? t('i_zenbu') : t('i_ichibu');
      else if (saigo === 'K') imi = p1 === 2 ? t('i_gyou') : t('i_gyouichibu');
      else imi = t('i_ue').replace('N', String(Math.max(p1, 1)));
      const g = svg(480, 240, { 'data-fit': 1, 'aria-label': t('aria2') });
      g.append(txt(20, 18, t('jiku2'), 's'));
      const lab = ['l_esc', 'l_kakko', 'l_suuji', 'l_saigo'];
      let x = 20;
      retsu.forEach((b, i) => { const w = b.length > 2 ? 48 : Math.max(26, 14 * b.length + 14);
        g.append(box(x, 40, w - 4, 28, i === 3 ? 'bxa' : 'bxb', 3), txt(x + (w - 4) / 2, 59, b, 'm'));
        g.append(txt(20, 90 + 17 * i, b + '：' + t(lab[i]), 's g')); x += w; });
      g.append(txt(20, 170, t('imi'), 's g'));
      g.append(s('rect', { x: 20, y: 178, width: 260, height: 30, rx: 4, style: 'fill:#151515;stroke:#8886' }));
      g.append(s('text', { x: 30, y: 198, style: `fill:${IRO[col]};font-size:14px` }, imi));
      g.append(txt(20, 232, t('memo2'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('retsu'), 'ESC[' + p1 + saigo), rd(t('imi'), imi)),
        msg(t(saigo === 'm' && p1 >= 30 && p1 <= 37 ? 's2_iro' : saigo === 'J' ? 's2_J' : saigo === 'K' ? 's2_K' : saigo === 'A' ? 's2_A' : 's2_sonota')));
      view.dataset.v = [p1, saigo].join(); if (!u) return;
      if (saigo === 'J') api.done(0); if (saigo === 'm' && p1 >= 30 && p1 <= 37) api.done(1);
    }
    draw();
  });

  add('konzai', (el, t, api) => {
    const K = ['gamen2', 'file', 'shinyou'];
    let k = 'gamen2', u = 0; const view = h('div');
    el.append(h('div', { class: 'row' }, pick(K.map(x => [x, t('b_' + x)]), 'gamen2', v => { k = v; u = 1; draw(); }).el), view);
    function draw() {
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria3') });
      g.append(txt(20, 18, t('jiku3'), 's'));
      g.append(txt(20, 42, t('onaji'), 's g'));
      g.append(s('rect', { x: 20, y: 50, width: 440, height: 26, rx: 4, style: 'fill:#151515;stroke:#8886' }));
      g.append(s('text', { x: 30, y: 68, style: 'fill:#d15b5b;font-size:13px;font-family:monospace' }, 'ESC [ 3 1 m'),
        s('text', { x: 140, y: 68, style: 'fill:#9cc4ff;font-size:13px;font-family:monospace' }, 'エラー 3 件'),
        s('text', { x: 240, y: 68, style: 'fill:#d15b5b;font-size:13px;font-family:monospace' }, 'ESC [ 0 m'));
      g.append(txt(20, 104, t('kekka'), 's g'));
      g.append(s('rect', { x: 20, y: 112, width: 440, height: 34, rx: 4, style: 'fill:#151515;stroke:#8886' }));
      if (k === 'gamen2') g.append(s('text', { x: 30, y: 134, style: 'fill:#d15b5b;font-size:14px;font-family:monospace' }, 'エラー 3 件'));
      else if (k === 'file') g.append(s('text', { x: 30, y: 134, style: 'fill:#d0d0d0;font-size:13px;font-family:monospace' }, '<1b>[31mエラー 3 件<1b>[0m'));
      else g.append(s('text', { x: 30, y: 134, style: 'fill:#d15b5b;font-size:14px;font-family:monospace' }, '（画面が消され、別の文字が出る）'));
      g.append(txt(20, 174, t('h_' + k), 's' + (k === 'gamen2' ? ' g' : ' r')), txt(20, 194, t('memo3'), 's g'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kekka'), t('r_' + k), k === 'gamen2' ? 'ok' : 'bad')),
        msg(t('s3_' + k)));
      view.dataset.v = [k].join(); if (!u) return;
      if (k === 'file') api.done(0); if (k === 'shinyou') api.done(1);
    }
    draw();
  });
})();
