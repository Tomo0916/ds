(() => {
  const { add, h, say } = window.CS;
  add('pain', (el, t, api) => {
    const seen = new Set(), o = h('div', { style: 'display:grid;gap:5px;justify-items:center;margin:12px 0' }), m = say(), W = [100, 86, 72, 58, 46, 36]; el.append(o, m.el);
    const bs = [5, 4, 3, 2, 1, 0].map(i => h('button', { type: 'button', class: 'cell', style: `width:${W[i]}%;min-width:150px;border:0;cursor:pointer;padding:11px 6px;font-family:inherit;font-size:14.5px`, onclick: () => { seen.add(i); draw(i); } }, t('i' + i))); o.append(...bs);
    function draw(i) { bs.forEach((b, k) => { const n = 5 - k; b.className = 'cell ' + (n === i ? 'k' : seen.has(n) ? (n > 3 ? 'r' : n > 1 ? 'a' : 'g') : ''); }); m.set(t('lab') + '：' + t('r' + i)); if (seen.size === 6) api.done(0); }
  });
})();
