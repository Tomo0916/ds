/* 「索引」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('idxcost', (el, t, api) => {
    /* 1日の仕事。[索引の名, その条件で探す回数, その条件で残る割合] */
    const J = [[[20000, 1e-6], [3000, 1e-4], [200, .6], [1, 1e-3]], [[2000, 1e-6], [1, 1e-4], [20, .6], [1, 1e-3]]], INS = [5000, 800000], ROW = 1e6, PG = 100; let k = 0, on = [false, false, false, false]; const view = h('div'), ok = [0, 0];
    el.append(row(t('k'), pick([0, 1].map(i => [i, t('k' + i)]), k, v => { k = +v; draw(1); }).el), view);
    const cost = (k, on) => { let rd = 0; const R = J[k].map(([c, f], i) => { const full = ROW / PG, ix = 3 + f * ROW, use = on[i] && ix < full; rd += c * (use ? ix : full); return { c, use, v: c * (use ? ix : full) }; }); const wr = INS[k] * (1 + 2 * on.filter(Boolean).length); return { R, rd, wr, all: rd + wr }; };
    const best = k => { let b = 1e99, bi; for (let m = 0; m < 16; m++) { const o = [0, 1, 2, 3].map(i => !!(m >> i & 1)), c = cost(k, o).all; if (c < b) { b = c; bi = o; } } return bi; };
    function draw(u) {
      const C = cost(k, on), man = v => v >= 1e8 ? t('oku', { n: (v / 1e8).toFixed(2) }) : t('man', { n: Math.round(v / 1e4).toLocaleString('en') }), b = best(k), good = b.every((x, i) => x === on[i]), g = svg(480, 74, { 'aria-label': t('aria') }), mx = Math.log10(3e8), W = v => Math.max(3, (Math.log10(v) - 4) / (mx - 4) * 280); [[t('rd'), C.rd, 'var(--blue)'], [t('wr'), C.wr, 'var(--acc)']].forEach(([l, v, c], i) => g.append(txt(4, 24 + i * 36, l, 's l'), s('rect', { x: 84, y: 8 + i * 36, width: W(v), height: 22, rx: 4, style: `fill:${c}` }), txt(92 + W(v), 25 + i * 36, man(v), 'l s b')));
      view.replaceChildren(h('div', { style: 'display:grid;gap:6px;margin:.6em 0' }, ...J[k].map(([c], i) => h('button', { type: 'button', 'aria-pressed': String(on[i]), style: `font:inherit;text-align:start;padding:.55em .8em;border-radius:8px;border:1.5px solid var(--${on[i] ? 'acc' : 'line'});background:var(--${on[i] ? 'accsoft' : 'card'});color:var(--ink);cursor:pointer`, onclick: () => { on[i] = !on[i]; draw(1); } }, h('b', {}, (on[i] ? '✓ ' : '＋ ') + t('i' + i)), h('span', { style: 'display:block;color:var(--sub);font-size:.9em' }, t('q', { n: c.toLocaleString('en') }) + (on[i] && !C.R[i].use ? t('nouse') : ''))))), g, h('div', { class: 'read' }, rd(t('all'), man(C.all), good ? 'ok' : '')), msg(t(good ? 's' + (k + 3) : on.every(x => !x) ? 's0' : on[2] ? 's2' : 's1'), good ? 'ok' : '')); if (!u) return; if (good) { ok[k] = 1; api.done(k); }
    }
    draw(); el._best = best;
  });
})();
