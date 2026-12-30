(() => {
  const { add, h, say } = window.CS;
  add('purdue', (el, t, api) => {
    const g = [0, 0, 0], o = h('div'), m = say(), n = say(); const bs = g.map((_, i) => h('button', { type: 'button', class: 'btn', style: 'text-align:left;justify-content:flex-start', onclick: () => { g[i] ^= 1; draw(); } })); el.append(h('div', { style: 'display:grid;gap:6px;margin:8px 0' }, ...bs), o, m.el, n.el); draw();
    function draw() {
      bs.forEach((b, i) => { b.textContent = (g[i] ? '✓ ' : '＋ ') + t('w' + i); b.classList.toggle('on', !!g[i]); b.setAttribute('aria-pressed', String(!!g[i])); });
      /* 上から下へ。どの段まで届くか */
      const L = ['l5', ...(g[0] ? ['l4'] : []), 'l3', 'l2', 'l1', 'l0'], stop = g[2] || g[0] ? (g[2] ? 1 : 2) : g[1] ? L.indexOf('l2') : L.length;
      o.replaceChildren(h('div', { style: 'display:grid;gap:5px;margin:12px 0;max-width:560px' }, ...L.map((x, i) => { const hit = i < stop; return h('div', { class: 'cell ' + (hit ? 'r' : 'g'), style: 'display:flex;justify-content:space-between;gap:12px;padding:10px 14px;font-family:inherit;text-align:left' }, h('span', {}, t(x)), h('b', { style: 'white-space:nowrap' }, t(hit ? 'hit' : 'safe'))); })));
      const last = { l5: '4・5', l4: '3.5', l3: '3' }[L[Math.min(stop, L.length) - 1]]; if (stop === L.length) { m.set(t('bad'), 'ng'); api.done(0); } else { m.set(t('mid', { n: last }), 'ok'); api.done(1); } n.set(g[2] ? t('one') : '');
    }
  });
})();
