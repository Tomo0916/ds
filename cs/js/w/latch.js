/* 単元「覚える回路とクロック」の体験ツール */
(() => {
  const { add, h, svg, s, txt, box, line, path, btn, slider, bin, logic: { gate, wire, dot, input, lamp } } = window.CS;

  add('sr', (el, t, api) => {
    let S = 0, R = 0, q = 0, n = 1, was = ''; const st = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' }); el.append(st, msg);
    const settle = () => { for (let i = 0; i < 4; i++) { q = 1 - (R | n); n = 1 - (S | q); } };
    function draw(u) {
      const g1 = gate('NOR', 260, 28), g2 = gate('NOR', 260, 148), g = svg(600, 220, { style: 'max-width:560px', 'aria-label': `S ${S} R ${R} Q ${q}` });
      g.append(wire([[97, 40], g1.in[0]], R), wire([[97, 180], g2.in[1]], S), wire([g1.out, [470, 50]], q), wire([g2.out, [470, 170]], n),
        wire([[390, 50], [390, 90], [210, 130], [210, 160], g2.in[0]], q), wire([[390, 170], [390, 130], [210, 90], [210, 60], g1.in[1]], n), dot(390, 50, q), dot(390, 170, n), g1.el, g2.el,
        input(80, 40, t('r'), R, () => { R ^= 1; draw(true); }), input(80, 180, t('s'), S, () => { S ^= 1; draw(true); }), lamp(488, 50, q, t('q')), lamp(488, 170, n, 'Q'), s('line', { x1: 513, y1: 159, x2: 524, y2: 159, class: 'ln' }));
      st.replaceChildren(g);
      msg.innerHTML = S && R ? t.html('bad') : S ? t.html('set') : R ? t.html('reset') : t.html('hold', { q });
      if (u) { if (!S && !R && was === 'S' && q) api.done(0); if (!S && !R && was === 'R' && !q) api.done(1); was = S && R ? '' : S ? 'S' : R ? 'R' : ''; }
    }
    const d0 = draw; draw = u => { settle(); d0(u); }; draw();
  });

  add('dff', (el, t, api) => {
    let D = 0, q = 0, ev = [], flips = 0; const st = h('div');
    el.append(h('div', { class: 'row' }, btn(t('d'), () => { D ^= 1; flips++; push(0); }), btn(t('clk'), () => { push(0); q = D; push(1); push(1); if (flips >= 2) api.done(0); flips = 0; push(0); }, 'primary'), btn(t('clear'), () => { ev = []; push(0); }, 'sm')), st);
    function push(c) { ev.push([D, c, q]); if (ev.length > 34) ev = ev.slice(-34); draw(); }
    function draw() {
      const g = svg(720, 190, { 'aria-label': `D ${D} Q ${q}` }), X = i => 80 + i * 18;
      [['n', 0, 'lnb'], ['c', 1, 'ln'], ['q', 2, 'lna']].forEach(([k, j, c]) => { const y = 40 + j * 58; let d = ''; ev.forEach((e, i) => { d += `${i ? 'L' : 'M'}${X(i)} ${y - e[j] * 26}H${X(i + 1)}`; }); g.append(line(80, y, 700, y, 'lns'), txt(0, y - 8, t(k), 's b'), path(d, c), txt(X(ev.length) + 8, y - ev[ev.length - 1][j] * 26 + 5, ev[ev.length - 1][j], 'mono b')); });
      ev.forEach((e, i) => { if (i && e[1] && !ev[i - 1][1]) g.append(line(X(i), 8, X(i), 164, 'lnr dash')); });
      st.replaceChildren(g);
    }
    push(0); push(0);
  });

  add('counter', (el, t, api) => {
    let v = 0, k = 1, n3 = 0, tm = null; const st = h('div'), run = btn(t('run'), () => { if (tm) stop(); else { tm = setInterval(() => { if (!el.isConnected) return clearInterval(tm); tick(); }, 600); run.textContent = t('stop'); } });
    const stop = () => { clearInterval(tm); tm = null; run.textContent = t('run'); };
    const tick = () => { const o = v; v = (v + k) & 15; if (o === 15 && v === 0) api.done(0); if (k === 3 && ++n3 >= 5) api.done(1); draw(); };
    el.append(slider(t('step'), 1, 7, 1, 1, x => String(x), x => { k = x; n3 = 0; draw(); }).el, st, h('div', { class: 'row' }, btn(t('tick'), tick, 'primary'), run, btn(t('zero'), () => { v = 0; draw(); }, 'sm')));
    function draw() {
      const nx = (v + k) & 15, g = svg(640, 190, { style: 'max-width:600px', 'aria-label': `${v} → ${nx}` });
      g.append(box(60, 40, 220, 70, 'bxk'), txt(170, 28, t('reg'), 'm s b'), txt(170, 84, `${bin(v, 4)} = ${v}`, 'm xl b mono inv'), box(430, 45, 120, 60, 'bxa'), txt(490, 82, t('plus', { k }), 'm l b'), window.CS.arrow(280, 75, 428, 75, 'ln'),
        path('M490 105V160H40V75H50', 'lna'), s('polygon', { points: '60,75 49,70 49,80', class: 'fa' }), txt(270, 152, `${t('next')} ${bin(nx, 4)} = ${nx}`, 'm mono b ac'));
      st.replaceChildren(g);
    }
    draw();
  });

  add('dram', (el, t, api) => {
    const O = [1, 0, 1, 1, 0, 1, 0, 1], LK = [.0062, 0, .0078, .0055, 0, .009, 0, .007]; let q, time, lost, last; const st = h('div'), m1 = h('p', { class: 'msg' }), m2 = h('p', { class: 'msg' });
    const rd = () => q.map(x => x > .5 ? 1 : 0);
    el.append(st, h('div', { class: 'row' }, btn(t('adv'), () => { time += 16; q = q.map((x, i) => x * Math.exp(-LK[i] * 16)); draw(true); }, 'primary'), btn(t('ref'), () => { q = rd(); draw(true); }), btn(t('new'), init, 'sm')), m1, m2);
    function init() { q = O.slice(); time = 0; draw(); }
    function draw(u) {
      const g = svg(640, 150, { style: 'max-width:560px', 'aria-label': rd().join('') });
      q.forEach((x, i) => { const X = 20 + i * 76; g.append(path(`M${X} 20V120H${X + 56}V20`, 'ln'), s('rect', { x: X + 2, y: 120 - x * 90, width: 52, height: x * 90, class: x > .5 ? 'fb' : 'fs', opacity: .8 }), txt(X + 28, 144, x > .5 ? 1 : 0, 'm l b mono ' + (rd()[i] !== O[i] ? 'r' : ''))); });
      g.append(line(10, 75, 630, 75, 'lnr dash')); st.replaceChildren(g);
      const ok = rd().every((x, i) => x === O[i]); m1.textContent = t('t', { t: time, b: rd().join('') }); m2.className = 'msg ' + (ok ? 'ok' : 'ng'); m2.textContent = t(ok ? 'good' : 'bad');
      if (u) { if (!ok) api.done(0); if (ok && time >= 200) api.done(1); }
    }
    init();
  });
})();
