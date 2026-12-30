(() => {
  const { add, h, say, slider, pick, rng } = window.CS;
  add('adv', (el, t, api) => {
    const r = rng(11), w = Array.from({ length: 64 }, () => r() < .5 ? -1 : 1), shape = '0100001011100111111111111011110111111111011001100111111000111100', x = [...shape].map(c => c === '1' ? .78 : .22), sg = Array.from({ length: 64 }, () => r() < .5 ? -1 : 1);
    /* はじめの点数が +2.4 になるように、ずらしの値を決める */
    const dot = v => v.reduce((a, b, i) => a + b * w[i], 0), bias = 2.4 - dot(x); let e = 0, k = 'adv', ready = 0; const got = new Set(), o = h('div'), m = say(), n = say();
    const grid = (v, lab) => h('div', {}, h('p', { class: 'cap' }, lab), h('div', { style: 'display:grid;grid-template-columns:repeat(8,17px);border:1.5px solid var(--line);width:max-content' }, ...v.map(p => { const g = Math.round(255 * (1 - Math.min(1, Math.max(0, p)))); return h('span', { style: `width:17px;height:17px;background:rgb(${g},${g},${g})` }); })));
    const sl = slider(t('eps'), 0, .12, .01, 0, v => Math.round(v * 100) + '%', v => { e = v; draw(); }), pk = pick([['adv', t('adv')], ['rnd', t('rnd')]], k, v => { k = v; draw(); }); el.append(pk.el, sl.el, o, m.el, n.el); ready = 1; draw();
    function draw() {
      if (!ready) return; const y = x.map((p, i) => p - e * (k === 'adv' ? w[i] : sg[i])), s = dot(y) + bias; o.replaceChildren(h('div', { style: 'display:flex;gap:22px;flex-wrap:wrap;margin:12px 0' }, grid(x, t('org')), grid(y, t('new'))));
      m.set(t('m', { s: (s > 0 ? '+' : '') + s.toFixed(1), a: t(s > 0 ? 'cat' : 'dog') }), s > 0 ? '' : 'ng'); n.set(e ? t(k === 'adv' ? 'ma' : 'mr') : ''); if (k === 'adv' && s < 0 && e <= .1) api.done(0); if (k === 'rnd' && e >= .04) api.done(1);
    }
  });
  add('agent', (el, t, api) => {
    const g = [0, 0, 0], o = h('div'); const bs = g.map((_, i) => h('button', { type: 'button', class: 'btn', style: 'text-align:left;justify-content:flex-start', onclick: () => { g[i] ^= 1; draw(); } })); el.append(h('div', { style: 'display:grid;gap:6px;margin:8px 0' }, ...bs), o); draw();
    function draw() {
      bs.forEach((b, i) => { b.textContent = (g[i] ? '✓ ' : '＋ ') + t('g' + i); b.classList.toggle('on', !!g[i]); b.setAttribute('aria-pressed', String(!!g[i])); });
      const L = g.every(Boolean) ? [['all', 'ok']] : !g.some(Boolean) ? [['none', 'ng']] : g.map((v, i) => v ? ['r' + i, i ? 'ok' : ''] : 0).filter(Boolean); o.replaceChildren(...L.map(([k, c]) => { const m = say(); m.set(t(k), c); return m.el; }));
      if (!g.some(Boolean)) api.done(0); if (g[1] || g[2]) api.done(1); if (g.every(Boolean)) api.done(2);
    }
  });
})();
