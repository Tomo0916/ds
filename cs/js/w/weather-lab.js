/* 追加の体験：降水確率を、行動に変える（しきい値と費用） */
(() => {
  const { add, h, s, svg, txt, line, slider, btn, rng, path } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v));
  add('umbrella', (el, t, api) => {
    let th = 50, L = 1000, sd = 1; const C = 100, view = h('div'), days = () => { const r = rng(sd * 97 + 5); return Array.from({ length: 100 }, () => { const p = Math.min(10, Math.floor(r() ** 1.35 * 11)) / 10; return [p, r() < p]; }); }; let D = days(); const cost = (th, L) => D.reduce((a, [p, w]) => a + (p * 100 >= th ? C : w ? L : 0), 0);
    el.append(slider(t('th'), 0, 110, 10, th, v => v > 100 ? t('never') : v ? t('ijo', { n: v }) : t('always'), v => { th = +v; draw(1); }).el, slider(t('l'), 200, 2000, 200, L, v => t('yen', { n: v }), v => { L = +v; draw(1); }).el, view, h('div', { class: 'row' }, btn(t('re'), () => { sd++; D = days(); draw(1); })));
    function draw(u) {
      const g = svg(480, 262, { 'data-fit': 1, 'aria-label': t('aria') }); D.forEach(([p, w], i) => { const x = 6 + i % 25 * 18.8, y = 4 + (i / 25 | 0) * 22, c = p * 100 >= th; g.append(s('rect', { x, y, width: 17, height: 20, rx: 4, class: c ? (w ? 'bxg' : 'bxb') : w ? 'bxr' : 'bx' })); if (w) g.append(txt(x + 8.5, y + 15, '●', 'm s')); });
      const A = Array.from({ length: 12 }, (_, i) => cost(i * 10, L)), mx = Math.max(...A), mn = Math.min(...A), X = i => 34 + i * 38, Y = v => 236 - v / mx * 116; g.append(line(16, 236, 474, 236, 'ln')); A.forEach((v, i) => { g.append(s('rect', { x: X(i) - 14, y: Y(v), width: 28, height: Math.max(1, 236 - Y(v)), rx: 3, class: i * 10 === th ? 'fa' : v === mn ? 'fg' : 'fk' }), txt(X(i), 254, i === 11 ? t('nv') : i * 10, 'm s')); });
      const c = cost(th, L), carry = D.filter(d => d[0] * 100 >= th).length, wet = D.filter(d => d[0] * 100 < th && d[1]).length, near = c <= mn * 1.08; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('carry'), t('niti', { n: carry })), rd(t('wet'), t('niti', { n: wet }), wet ? 'ng' : 'ok'), rd(t('cost'), t('yen', { n: c.toLocaleString('ja-JP') }), near ? 'ok' : '')), h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, h('b', { class: near ? 'ok' : '' }, t(th === 0 ? 's0' : th > 100 ? 's1' : near ? 's2' : th / 100 > C / L ? 's3' : 's4', { n: Math.round(C / L * 100) })))); if (!u) return; if (near && th && th <= 100) (draw.z = draw.z || new Set()).add(L <= 400 ? 'a' : L >= 1600 ? 'b' : 'c'); if (draw.z && draw.z.size) api.done(0); if (draw.z && draw.z.has('a') && draw.z.has('b')) api.done(1);
    }
    draw();
  });
})();
