/* 単元「足し算をする回路」の体験ツール */
(() => {
  const { add, h, svg, s, txt, box, line, pick, bits, bin, logic: { gate, wire, dot, input, lamp } } = window.CS;

  add('half', (el, t, api) => {
    let a = 0, b = 0; const st = h('div'), msg = h('p', { class: 'msg mono' }), seen = new Set(); el.append(st, msg);
    function draw(u) {
      const S = a ^ b, C = a & b, x = gate('XOR', 230, 26), y = gate('AND', 230, 126), g = svg(560, 200, { style: 'max-width:540px', 'aria-label': `${a} + ${b} = ${a + b}` });
      g.append(wire([[87, 38], x.in[0]], a), wire([[87, 158], y.in[1]], b), wire([[130, 38], [130, 138], y.in[0]], a), wire([[170, 158], [170, 58], x.in[1]], b), dot(130, 38, a), dot(170, 158, b), wire([x.out, [400, 48]], S), wire([y.out, [400, 148]], C), x.el, y.el,
        input(70, 38, 'A', a, () => { a ^= 1; draw(true); }), input(70, 158, 'B', b, () => { b ^= 1; draw(true); }), lamp(418, 48, S, t('s')), lamp(418, 148, C, t('c')));
      st.replaceChildren(g); msg.textContent = t('eq', { a, b, v: a + b, c: C, s: S }); if (u) { seen.add(a * 2 + b); if (seen.size === 4 || (seen.size === 3 && !seen.has(0))) api.done(0); }
    }
    draw();
  });

  add('full', (el, t, api) => {
    let a = 1, b = 0, n = 0; const st = h('div'), msg = h('p', { class: 'msg mono' }); el.append(st, msg);
    function draw(u) {
      const s1 = a ^ b, c1 = a & b, S = s1 ^ n, c2 = s1 & n, C = c1 | c2;
      const x1 = gate('XOR', 170, 22), a1 = gate('AND', 330, 196), x2 = gate('XOR', 400, 34), a2 = gate('AND', 330, 124), o = gate('OR', 480, 160), g = svg(700, 262, { 'aria-label': `${a} + ${b} + ${n} = ${a + b + n}` });
      g.append(wire([[77, 34], x1.in[0]], a), wire([[77, 100], [140, 100], [140, 54], x1.in[1]], b), wire([[77, 166], [290, 166], [290, 156], a2.in[1]], n), wire([[270, 166], [270, 66], x2.in[1]], n),
        wire([x1.out, [300, 44], [300, 46], x2.in[0]], s1), wire([[250, 44], [250, 136], a2.in[0]], s1),
        wire([[112, 34], [112, 228], a1.in[1]], a), wire([[140, 100], [140, 208], a1.in[0]], b),
        wire([a2.out, [440, 146], [440, 172], o.in[0]], c2), wire([a1.out, [440, 218], [440, 192], o.in[1]], c1), wire([x2.out, [590, 56]], S), wire([o.out, [590, 182]], C),
        dot(112, 34, a), dot(140, 100, b), dot(270, 166, n), dot(250, 44, s1), x1.el, x2.el, a1.el, a2.el, o.el,
        input(60, 34, 'A', a, () => { a ^= 1; draw(true); }), input(60, 100, 'B', b, () => { b ^= 1; draw(true); }), input(60, 166, t('cin'), n, () => { n ^= 1; draw(true); }), lamp(608, 56, S, t('s')), lamp(608, 182, C, t('c')));
      st.replaceChildren(g); msg.textContent = t('eq', { a, b, n, v: a + b + n, c: C, s: S }); if (u) { if (a + b + n === 3) api.done(0); if (n && !a && !b) api.done(1); }
    }
    draw();
  });

  add('ripple', (el, t, api) => {
    let sub = 0; const A = bits(4, { labels: [8, 4, 2, 1], value: 5, on: () => draw(true) }), B = bits(4, { labels: [8, 4, 2, 1], value: 3, on: () => draw(true) }), st = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const rw = (n, b) => h('div', { style: 'display:grid;grid-template-columns:2em minmax(0,260px);align-items:center;margin:6px 0' }, h('b', {}, t(n)), b.el);
    el.append(pick([[0, t('add')], [1, t('sub')]], 0, v => { sub = v; draw(true); }).el, h('div', { style: 'display:flex;flex-wrap:wrap;gap:0 34px' }, rw('a', A), rw('b', B)), st, msg);
    function draw(u) {
      const a = A.v, b = B.v, g = svg(720, 268, { 'aria-label': bin(a, 4) + (sub ? ' − ' : ' + ') + bin(b, 4) }); let c = sub, r = 0; const cs = [c];
      const X = i => 560 - i * 160;
      g.append(wire([[704, 74], [704, 160], [X(0) + 104, 160]], sub), wire([[X(3) + 74, 74], [704, 74]], sub), txt(716, 62, t('m') + ' ' + sub, 'e s b'));
      for (let i = 0; i < 4; i++) {
        const x = X(i), p = a >> i & 1, q = b >> i & 1, z = q ^ sub, sm = p + z + c, S = sm & 1, C = sm >> 1; r |= S << i;
        g.append(wire([[x + 20, 24], [x + 20, 130]], p), wire([[x + 58, 24], [x + 58, 52]], q), wire([[x + 74, 74], [x + 74, 74]], sub), box(x + 42, 52, 48, 28, z !== q ? 'bxa' : 'bx', 6), txt(x + 66, 71, 'XOR', 'm s b'), wire([[x + 66, 80], [x + 66, 130]], z), dot(x + 90, 74, sub),
          box(x - 4, 130, 100, 60, 'bx'), txt(x + 46, 156, '+', 'm xl b'), txt(x + 46, 180, `${p}+${z}+${c}`, 'm s mono'), wire([[x + 46, 190], [x + 46, 226]], S), txt(x + 46, 252, S, 'm xl b mono'), txt(x + 20, 18, p, 'm mono b'), txt(x + 58, 18, q, 'm mono b'));
        if (i < 3) g.append(wire([[x - 4, 160], [X(i + 1) + 96, 160]], C), txt((x - 4 + X(i + 1) + 96) / 2, 150, C, 'm mono ' + (C ? 'ac b' : 's'))); else g.append(wire([[x - 4, 160], [36, 160]], C), txt(26, 165, C, 'm mono ' + (C ? 'ac b' : 's')));
        c = C; cs.push(C);
      }
      st.replaceChildren(g);
      const sx = r > 7 ? r - 16 : r, ov = !sub && c; msg.innerHTML = t.html(sub ? 'eqs' : 'eqa', { a, b, v: r }) + (sub && b > a ? ' ' + t('sg', { x: String(sx).replace('-', '−') }) : '') + (ov ? '　' + t('over') : '');
      if (!u) return; if (!sub && cs.slice(1).every(x => x) && ((a ^ b) & 14) === 14) api.done(0); if (sub && a === 7 && b === 3) api.done(1); if (sub && b > a) api.done(2);
    }
    draw();
  });
})();
