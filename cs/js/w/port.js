/* 講座「1台の中の、部屋番号」：ポート番号・決まりの順番・覚えておく門番・穴あけ */
(() => {
  const { add, h, s, svg, txt, line, arrow, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m), ID = { ore: '192.0.2.10', sv: '198.51.100.20', sv2: '203.0.113.80' };

  /* 1. 届いた荷物を、どの会話へ渡す？ */
  const KW = [['k0', 51000, 'sv', 443], ['k1', 51001, 'sv', 443], ['k2', 51002, 'sv2', 443], ['k3', 51000, 'sv2', 993]], PK = [[51001, 'sv', 443, 1], [51002, 'sv2', 443, 2], [51000, 'sv2', 993, 3], [51000, 'sv', 443, 0]];
  add('ptdemux', (el, t, api) => {
    let i = 0, ok = 0, miss = 0, m = 's0', u = 0; const view = h('div'); el.append(view);
    function draw() {
      const g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }), p = PK[i]; if (p) { g.append(s('rect', { x: 8, y: 6, width: 464, height: 46, rx: 8, class: 'bxa' }), txt(18, 24, t('todoita', { n: i + 1 }), 's'), txt(18, 43, t('kara', { a: ID[p[1]], b: p[2] }), 'b mono'), txt(462, 43, t('made', { n: p[0] }), 'e b mono ac')); } KW.forEach(([k, a, b, c], j) => { const y = 64 + j * 28; g.append(s('rect', { x: 8, y, width: 464, height: 24, rx: 4, class: 'bx' }), txt(18, y + 16, t(k), 's'), txt(236, y + 16, t('jibun', { n: a }), 's mono'), txt(330, y + 16, ID[b] + ':' + c, 's mono')); });
      view.replaceChildren(g, h('div', { class: 'row' }, ...(p ? KW.map(([k], j) => btn(t(k), () => { u = 1; if (j === PK[i][3]) { ok++; m = 's_ok' + i; i++; } else { miss++; m = PK[i][0] === KW[j][1] || PK[i][1] === KW[j][2] ? 's_oshii' : 's_ng'; } draw(); })) : [btn(t('mou'), () => { i = ok = 0; m = 's0'; draw(); })])), h('div', { class: 'read' }, rd(t('watashita'), ok + ' / 4', ok === 4 ? 'ok' : '')), msg(t(m))); view.dataset.v = [i, ok, miss].join(); if (u && ok === 4) api.done(0);
    }
    draw();
  });

  /* 2. 決まりは、上から順に */
  const RU = { zen: ['*', '*', 0], web: ['*', 443, 1], kan: ['naka', 22, 1], warui: ['warui', '*', 0] }, TS = [['soto', 443, 1], ['naka', 22, 1], ['soto', 22, 0], ['warui', 443, 0], ['naka', 443, 1], ['soto', 3306, 0]];
  add('ptrule', (el, t, api) => {
    let O = ['zen', 'web', 'kan', 'warui'], u = 0; const view = h('div'); el.append(view); const D = new Set();
    function draw() {
      const R = TS.map(([w, p, x]) => { const k = O.findIndex(q => (RU[q][0] === '*' || RU[q][0] === w) && (RU[q][1] === '*' || RU[q][1] === p)); const a = k < 0 ? 0 : RU[O[k]][2]; return [w, p, x, a, k]; }), n = R.filter(r => r[2] === r[3]).length;
      const list = h('div', {}, ...O.map((q, i) => h('div', { class: 'row', style: 'align-items:center;flex-wrap:nowrap' }, h('span', { style: 'flex:1;min-width:0' }, h('b', {}, i + 1 + '. '), t('r_' + q)), btn(t('ue'), () => { if (!i) return; O = O.slice(); [O[i - 1], O[i]] = [O[i], O[i - 1]]; u = 1; draw(); }))));
      const g = svg(480, 176, { 'data-fit': 1, 'aria-label': t('aria') }); R.forEach(([w, p, x, a, k], i) => { const y = 4 + i * 29; g.append(s('rect', { x: 6, y, width: 468, height: 25, rx: 4, class: x === a ? 'bx' : 'bxr' }), txt(16, y + 17, t('w_' + w), 's'), txt(170, y + 17, t('p', { n: p }), 's mono'), txt(262, y + 17, t('atatta', { n: k + 1 }), 's'), txt(464, y + 17, t(a ? 'toosu' : 'tomeru') + (x === a ? '' : t('chigau')), 'e s ' + (x === a ? 'g' : 'r'))); });
      const leak = R[3][3] === 1; view.replaceChildren(list, g, h('div', { class: 'read' }, rd(t('tadashii'), n + ' / 6', n === 6 ? 'ok' : 'bad')), msg(t(n === 6 ? 's_yoi' : leak ? 's_more' : O[0] === 'zen' ? 's_zen' : 's_mada'))); view.dataset.v = [O.join('>'), n].join(); if (!u) return; if (leak) D.add(1); if (n === 6) api.done(0); if (leak) api.done(1);
    }
    draw();
  });

  /* 3. 覚えておく門番 */
  const FL = [['out', 'sv', 443, 51000, 1], ['in', 'sv', 443, 51000, 1], ['in', 'sv2', 443, 51000, 0], ['in', 'sv2', 40000, 22, 0], ['in', 'sv', 443, 51000, 1]];
  add('ptstate', (el, t, api) => {
    let m = 'zen', u = 0; const seen = new Set(), view = h('div'); el.append(h('div', { class: 'row' }, pick(['zen', 'ban', 'oboe'].map(k => [k, t(k)]), m, v => { m = v; u = 1; draw(); }).el), view);
    function draw() {
      const T = [], R = FL.map(([d, w, p, q, x]) => { let a; if (d === 'out') { a = 1; T.push([w, p, q].join()); } else a = m === 'zen' ? 0 : m === 'ban' ? (p === 443 ? 1 : 0) : (T.includes([w, p, q].join()) ? 1 : 0); return [d, w, p, q, x, a]; }), n = R.filter(r => r[4] === r[5]).length, g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(txt(50, 14, t('watashi'), 'm s'), txt(430, 14, t('soto'), 'm s'), line(240, 20, 240, 210, 'lna', { style: 'stroke-width:3' })); R.forEach(([d, w, p, q, x, a], i) => { const y = 44 + i * 38, c = x === a ? (a ? 'ln' : 'dash') : 'lnr'; g.append(arrow(d === 'out' ? 60 : 420, y, d === 'out' ? 420 : a ? 60 : 250, y, c), txt(d === 'out' ? 66 : 414, y - 6, t('f' + i), (d === 'out' ? '' : 'e ') + 's'), txt(d === 'out' ? 414 : 66, y - 6, a ? t('tootta') : '', (d === 'out' ? 'e ' : '') + 's ' + (x === a ? 'g' : 'r'))); if (!a) g.append(txt(232, y + 4, t('tometa') + (x ? '…' : ''), 'e s ' + (x ? 'r' : 'g'))); });
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tadashii'), n + ' / 5', n === 5 ? 'ok' : 'bad')), msg(t('s_' + m))); view.dataset.v = [m, n].join(); if (!u) return; seen.add(m); if (seen.has('ban') && seen.has('oboe')) api.done(0);
    }
    draw();
  });

  /* 4. 両方から送って、穴をあける */
  add('ptpunch', (el, t, api) => {
    let sym = 0, u = 0, S, m = 's0'; const view = h('div'), z = () => { S = { a: 0, b: 0, na: 0, nb: 0, okA: 0, okB: 0, rel: 0 }; m = 's0'; }; z(); el.append(h('div', { class: 'row' }, pick([['0', t('onaji')], ['1', t('betsu')]], '0', v => { sym = +v; z(); u = 1; draw(); }).el), view);
    const send = w => { const o = w === 'a' ? 'b' : 'a'; S[w] = 1; S['n' + w]++; const got = S[o] && !sym; if (got) S[w === 'a' ? 'okB' : 'okA'] = 1; m = got ? 's_todoita' : S[o] ? 's_betsu' : 's_suteta'; S.last = [w, got]; };
    function draw() {
      const g = svg(480, 200, { 'data-fit': 1, 'aria-label': t('aria') }), bx = (x, y, w, k, c) => g.append(s('rect', { x, y, width: w, height: 34, rx: 6, class: c }), txt(x + w / 2, y + 22, t(k), 'm s')); bx(190, 6, 100, 'nakadachi', S.rel ? 'bxg' : 'bx'); bx(6, 118, 60, 'a', 'bxb'); bx(414, 118, 60, 'b', 'bxb'); bx(104, 118, 62, 'ruA', S.a ? 'bxa' : 'bx'); bx(314, 118, 62, 'ruB', S.b ? 'bxa' : 'bx'); g.append(line(66, 135, 104, 135, 'ln'), line(376, 135, 414, 135, 'ln'), line(150, 118, 215, 40, S.rel ? 'lng' : 'dash'), line(330, 118, 265, 40, S.rel ? 'lng' : 'dash'), txt(135, 170, S.a ? t('ana', { n: sym ? 40002 : 40001 }) : t('nashi'), 'm s'), txt(345, 170, S.b ? t('ana', { n: sym ? 50002 : 50001 }) : t('nashi'), 'm s'), txt(135, 190, t('kiita', { n: 40001 }), 'm s'), txt(345, 190, t('kiita', { n: 50001 }), 'm s'));
      if (S.last) { const [w, got] = S.last; g.append(w === 'a' ? arrow(170, 135, 306, 135, got ? 'lng' : 'lnr') : arrow(310, 135, 174, 135, got ? 'lng' : 'lnr')); if (!got) g.append(txt(w === 'a' ? 296 : 184, 126, '×', 'm b r')); } const ok = S.okA && S.okB;
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('okuruA'), () => { u = 1; send('a'); draw(); }), btn(t('okuruB'), () => { u = 1; send('b'); draw(); }), btn(t('tsugu'), () => { u = 1; S.rel = 1; S.last = 0; m = 's_tsugu'; draw(); }), btn(t('saisho'), () => { z(); draw(); })), h('div', { class: 'read' }, rd(t('chokusetsu'), t(ok ? 'tsunagatta' : 'mada'), ok ? 'ok' : '')), msg(t(ok && m === 's_todoita' ? 's_ok' : m))); view.dataset.v = [sym, S.na, S.nb, S.okA, S.okB, S.rel].join(); if (!u) return; if (ok) api.done(0); if (sym && S.na && S.nb && S.rel) api.done(1);
    }
    draw();
  });
})();
