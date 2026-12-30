(() => {
  const { add, h, say } = window.CS;
  add('backup', (el, t, api) => {
    /* 災難 d0..d3 のあとに残るか */
    const S = [[1, 0, 0, 1], [1, 0, 0, 0], [1, 0, 1, 1], [1, 1, 0, 0], [1, 1, 1, 1]], on = [0, 0, 0, 0, 0], c = h('div', { style: 'display:grid;gap:6px;margin:8px 0' }), o = h('div'), m = say(); S[4][1] = 0;
    const bs = on.map((_, i) => h('button', { type: 'button', class: 'btn', style: 'text-align:left;justify-content:flex-start', onclick: () => { on[i] ^= 1; draw(); } })); c.append(...bs); el.append(c, o, m.el); draw();
    function draw() {
      bs.forEach((b, i) => { b.textContent = (on[i] ? '✓ ' : '＋ ') + t('b' + i); b.classList.toggle('on', !!on[i]); b.setAttribute('aria-pressed', String(!!on[i])); });
      const r = [0, 1, 2, 3].map(d => on.some((x, i) => x && S[i][d])), n = r.filter(Boolean).length;
      o.replaceChildren(...r.map((v, d) => h('p', { style: 'margin:4px 0' }, h('span', { class: 'cell ' + (v ? 'g' : 'r'), style: 'margin-right:8px' }, t(v ? 'ok' : 'ng')), t('d' + d))));
      if (!on.some(Boolean)) m.set(t('pick')); else if (n === 4) { m.set(t('all'), 'ok'); api.done(0); } else m.set(t('m', { n }));
    }
  });
})();
