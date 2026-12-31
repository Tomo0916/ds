/* 「トランザクション」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('mvccread', (el, t, api) => {
    /* 口座4つ。集計は左から1つずつ読む。途中で「右から左へ」送金が入る */
    let V, clock, st, pos, got, m = 0, mv; const view = h('div'); const reset = () => { V = [0, 1, 2, 3].map(() => [{ v: 500, at: 0 }]); clock = 0; st = 0; pos = 0; got = []; mv = 0; }; reset(); el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; reset(); draw(); }).el), view);
    const see = i => m ? [...V[i]].reverse().find(x => x.at <= st).v : V[i][V[i].length - 1].v;
    function draw(u) {
      const g = svg(480, 214, { 'aria-label': t('aria') }), X = i => 8 + i * 118; g.append(txt(8, 16, t('now'), 's')); V.forEach((L, i) => { const cur = L[L.length - 1], rdg = pos === i && pos < 4; g.append(txt(X(i) + 55, 40, 'ABCD'[i], 'm b')); const show = L.slice(-3); show.forEach((x, k) => { const last = x === cur, y = 48 + (show.length - 1 - k) * 36, used = m && x === [...L].reverse().find(q => q.at <= st) && (pos > 0 || got.length); g.append(s('rect', { x: X(i), y, width: 110, height: 31, rx: 6, class: last ? 'bxa' : 'bxs', style: last ? '' : 'opacity:.75' })); g.append(txt(X(i) + 55, y + 21, x.v, last ? 'm b' : 'm')); if (used && !last) g.append(txt(X(i) + 100, y + 21, '←', 'e s')); }); const y = 176; g.append(s('rect', { x: X(i), y, width: 110, height: 32, rx: 6, class: got[i] != null ? 'bxb' : 'bxs', style: rdg ? 'stroke-width:3;stroke:var(--blue)' : '' }), txt(X(i) + 55, y + 21, got[i] != null ? got[i] : rdg ? t('next') : '－', 'm')); }); g.append(txt(8, 170, t('rep'), 's'));
      const sum = got.reduce((a, b) => a + b, 0), fin = pos === 4, bad = fin && sum !== 2000, old = V.reduce((a, L) => a + L.length - 1, 0); const rb = btn(t('read'), () => { if (pos >= 4) return; if (!pos) st = clock; got.push(see(pos)); pos++; draw(1); }, 'pri'), mb = btn(t('send'), () => { if (mv >= 2) return; mv++; clock++; const to = mv === 1 ? 0 : 1, fr = mv === 1 ? 3 : 2; V[fr].push({ v: V[fr][V[fr].length - 1].v - 200, at: clock }); V[to].push({ v: V[to][V[to].length - 1].v + 200, at: clock }); draw(1); }); if (fin) rb.disabled = true; if (mv >= 2) mb.disabled = true;
      view.replaceChildren(g, h('div', { class: 'row' }, rb, mb, btn(t('re'), () => { reset(); draw(); })), h('div', { class: 'read' }, rd(t('sum'), fin ? sum : '？', fin ? (bad ? 'ng' : 'ok') : ''), rd(t('real'), 2000), rd(t('old'), t('ko', { n: old }))), msg(t(!pos ? 's0' : !fin ? (mv ? 's2' : 's1') : bad ? 's3' : !mv ? 's5' : m ? 's4' : 's6'), fin ? (bad ? 'ng' : 'ok') : '')); if (!u) return; if (bad) api.done(0); if (fin && m && mv && V[3].length > 1 && got[3] === 500 && V[3][1].at > st) api.done(1);
    }
    draw();
  });
})();
