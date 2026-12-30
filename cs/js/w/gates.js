/* 単元「論理回路」の体験ツール */
(() => {
  const { add, h, svg, s, txt, line, box, pick, logic: { F, gate, wire, dot, input, lamp } } = window.CS;

  add('inverter', (el, t, api) => {
    let v = 0; const st = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' }); el.append(st, msg);
    function sw(g, x, y, on, name, c) { g.append(dot(x, y, on), dot(x, y + 46, on), s('line', { x1: x, y1: y + 46, x2: on ? x : x + 26, y2: on ? y : y + 6, class: on ? 'lna' : 'ln', style: 'stroke-width:4' }), txt(x + 38, y + 28, name, 's ' + (on ? 'b' : ''))); }
    function draw(u) {
      const o = 1 - v, g = svg(480, 300, { 'aria-label': `${t('in')} ${v} ${t('out')} ${o}`, viewBox: '62 0 480 300' }), X = 300;
      g.append(line(X - 60, 24, X + 60, 24, 'ln'), txt(X - 70, 29, t('plus'), 'e b'), line(X - 60, 276, X + 60, 276, 'ln'), txt(X - 70, 281, t('gnd'), 'e b'));
      g.append(wire([[X, 24], [X, 60]], 1), wire([[X, 106], [X, 194]], o), wire([[X, 240], [X, 276]], 0), wire([[X, 150], [464, 150]], o));
      g.append(wire([[137, 150], [190, 150]], v), wire([[190, 83], [190, 217]], v), wire([[190, 83], [282, 83]], v), wire([[190, 217], [282, 217]], v));
      sw(g, X, 60, !v, t('p')); sw(g, X, 194, !!v, t('n'));
      g.append(input(120, 150, t('in'), v, () => { v = 1 - v; draw(true); }), lamp(482, 150, o, t('out')));
      st.replaceChildren(g); msg.innerHTML = t.html('e' + v); if (u) api.done(0);
    }
    draw();
  });

  add('gates', (el, t, api) => {
    const G = ['AND', 'OR', 'XOR', 'NAND'], log = Object.fromEntries(G.map(g => [g, {}])); let ty = 'AND', a = 0, b = 0, u = false;
    const st = h('div', { style: 'flex:2 1 320px' }), tb = h('div', { style: 'flex:1 1 170px' }), msg = h('p', { class: 'msg' });
    el.append(pick(G.map(g => [g, t(g.toLowerCase())]), ty, x => { ty = x; u = true; draw(); }).el, msg, h('div', { style: 'display:flex;flex-wrap:wrap;gap:20px;align-items:center' }, st, tb));
    function draw() {
      const o = F[ty](a, b); if (u) log[ty][`${a}${b}`] = o;
      const g = svg(400, 160, { 'aria-label': `${ty} ${a} ${b} = ${o}` }), q = gate(ty, 160, 58);
      g.append(wire([[87, 40], [130, 40], [130, q.in[0][1]], q.in[0]], a), wire([[87, 120], [130, 120], [130, q.in[1][1]], q.in[1]], b), wire([q.out, [298, 80]], o), q.el, input(70, 40, 'A', a, () => { a = 1 - a; u = true; draw(); }), input(70, 120, 'B', b, () => { b = 1 - b; u = true; draw(); }), lamp(316, 80, o, t('out')));
      st.replaceChildren(g); msg.innerHTML = t.html('d' + ty);
      tb.replaceChildren(h('table', { class: 't', style: 'min-width:0' }, h('tr', {}, h('th', {}, 'A'), h('th', {}, 'B'), h('th', {}, t('out'))), ...['00', '01', '10', '11'].map(k => h('tr', { style: k === `${a}${b}` ? 'background:var(--accsoft)' : '' }, h('td', { class: 'mono', style: 'padding-left:8px' }, k[0]), h('td', { class: 'mono' }, k[1]), h('td', { class: 'mono' }, h('b', {}, log[ty][k] === undefined ? '？' : log[ty][k]))))));
      if (Object.keys(log.AND).length === 4) api.done(0); if (Object.keys(log.XOR).length === 4) api.done(1); if (log.OR['11'] !== undefined && log.XOR['11'] !== undefined) api.done(2);
    }
    draw();
  });

  add('spec', (el, t, api) => {
    const W = [(a, b, c) => (a | b) & c, (a, b, c) => 1 - ((a | b) & c), (a, b, c) => a ^ b ^ c], GS = ['AND', 'OR', 'XOR', 'NAND', 'NOR']; let k = 0, g1 = 'AND', g2 = 'AND';
    const st = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' }), spec = h('p', { class: 'msg' });
    el.append(pick([0, 1, 2].map(i => [i, t('o' + (i + 1))]), 0, x => { k = x; draw(true); }).el, spec, h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('g1')), pick(GS.map(x => [x, x]), g1, x => { g1 = x; draw(true); }).el), h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('g2')), pick(GS.map(x => [x, x]), g2, x => { g2 = x; draw(true); }).el), st, msg);
    function draw(u) {
      spec.textContent = t('s' + (k + 1));
      const rows = Array.from({ length: 8 }, (_, i) => { const a = i >> 2, b = i >> 1 & 1, c = i & 1; return [a, b, c, W[k](a, b, c), F[g2](F[g1](a, b), c)]; }), bad = rows.filter(r => r[3] !== r[4]).length;
      const g = svg(480, 130, { 'aria-label': `(A ${g1} B) ${g2} C` }), q = gate(g1, 110, 12), z = gate(g2, 270, 40);
      g.append(wire([[40, 24], q.in[0]], 0), wire([[40, 44], q.in[1]], 0), wire([q.out, [250, 34], [250, 52], z.in[0]], 0), wire([[40, 104], [250, 104], [250, 72], z.in[1]], 0), wire([z.out, [392, 62]], 0), q.el, z.el, txt(20, 29, 'A', 'm b'), txt(20, 49, 'B', 'm b'), txt(20, 109, 'C', 'm b'), txt(402, 67, t('got'), 'b'));
      st.replaceChildren(g, h('div', { class: 'scroll' }, h('table', { class: 't', style: 'min-width:0' }, ...[['A', 0], ['B', 1], ['C', 2], [t('want'), 3], [t('got'), 4]].map(([n, i]) => h('tr', {}, h('th', { style: 'white-space:nowrap' }, n), ...rows.map(r => h('td', { class: 'mono', style: i === 4 ? `color:var(--${r[3] === r[4] ? 'ok' : 'ng'});font-weight:700` : '' }, r[i])))))));
      msg.className = 'msg ' + (bad ? '' : 'ok'); msg.textContent = bad ? t('ng', { n: bad }) : t('ok'); if (u && !bad) api.done(k);
    }
    draw();
  });

  add('nand', (el, t, api) => {
    let k = 0, a = 0, b = 0; const st = h('div'), seen = new Set(), N = F.NAND;
    el.append(pick([[0, t('t1')], [1, t('t2')], [2, t('t3')]], 0, x => { k = x; draw(true); }).el, st);
    function draw(u) {
      const g = svg(480, 190, { 'aria-label': t('t' + (k + 1)) }), A = y => input(64, y, 'A', a, () => { a = 1 - a; draw(true); }), B = y => input(64, y, 'B', b, () => { b = 1 - b; draw(true); }); let o;
      const tied = (q, x, y, v) => { g.append(wire([[x, y], [x, q.in[0][1]], q.in[0]], v), wire([[x, y], [x, q.in[1][1]], q.in[1]], v), dot(x, y, v)); };
      if (k === 0) { const q = gate('NAND', 220, 73); o = N(a, a); g.append(wire([[81, 95], [190, 95]], a)); tied(q, 190, 95, a); g.append(wire([q.out, [422, 95]], o), q.el, A(95), lamp(440, 95, o), txt(440, 134, 'NOT A', 'm b s')); }
      if (k === 1) { const q = gate('NAND', 170, 73), z = gate('NAND', 330, 73), m = N(a, b); o = N(m, m); g.append(wire([[81, 50], [130, 50], [130, q.in[0][1]], q.in[0]], a), wire([[81, 140], [130, 140], [130, q.in[1][1]], q.in[1]], b), wire([q.out, [300, 95]], m)); tied(z, 300, 95, m); g.append(wire([z.out, [422, 95]], o), q.el, z.el, A(50), B(140), lamp(440, 95, o), txt(440, 134, 'A AND B', 'm b s')); }
      if (k === 2) { const q = gate('NAND', 170, 28), r = gate('NAND', 170, 118), z = gate('NAND', 340, 73), na = N(a, a), nb = N(b, b); o = N(na, nb); g.append(wire([[81, 50], [140, 50]], a), wire([[81, 140], [140, 140]], b)); tied(q, 140, 50, a); tied(r, 140, 140, b); g.append(wire([q.out, [300, 50], [300, z.in[0][1]], z.in[0]], na), wire([r.out, [300, 140], [300, z.in[1][1]], z.in[1]], nb), wire([z.out, [422, 95]], o), q.el, r.el, z.el, A(50), B(140), lamp(440, 95, o), txt(440, 134, 'A OR B', 'm b s')); }
      st.replaceChildren(g); if (u) { if (o) seen.add(k); if (seen.size === 3) api.done(0); }
    }
    draw();
  });
})();
