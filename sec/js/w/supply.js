(() => {
  const { add, h, say, btn } = window.CS;
  add('deps', (el, t, api) => {
    const T = { app: ['web-kit', 'date-lib', 'chart-ui'], 'web-kit': ['http-core', 'cookie-x', 'route-x'], 'date-lib': ['tz-data'], 'chart-ui': ['svg-kit', 'color-x', 'math-x'], 'http-core': ['log-x', 'url-x', 'zip-x'], 'route-x': ['path-x'], 'svg-kit': ['xml-x', 'color-x'], 'math-x': ['big-x'], 'log-x': ['fmt-x', 'str-x'], 'xml-x': ['str-x', 'ent-x'], 'zip-x': ['crc-x'] };
    let d = 1, find = 0, sb = 0; const see = new Set(), o = h('div'), m = say(), n = say();
    const sbb = btn(t('sbom'), () => { sb ^= 1; sbb.classList.toggle('on', !!sb); sbb.setAttribute('aria-pressed', String(!!sb)); draw(); });
    el.append(h('div', { class: 'row' }, btn(t('open'), () => { d = Math.min(4, d + 1); draw(); }, 'primary'), btn(t('close'), () => { d = 1; find = 0; draw(); })), o, m.el, h('div', { class: 'row' }, btn(t('news'), () => { find = 1; draw(); }), sbb), n.el); draw();
    function draw() {
      const lv = [T.app], all = new Set(T.app); for (let i = 1; i < d; i++) { const s = new Set(); lv[i - 1].forEach(x => (T[x] || []).forEach(y => { if (!all.has(y)) { s.add(y); all.add(y); } })); lv.push([...s]); }
      const vis = all.has('log-x');
      o.replaceChildren(h('p', { style: 'margin:12px 0 6px' }, h('span', { class: 'cell k', style: 'padding:6px 12px' }, t('app'))), ...lv.map((L, i) => h('div', { style: `margin:6px 0 6px ${i * 14 + 14}px;display:flex;flex-wrap:wrap;gap:5px;border-left:3px solid var(--rule);padding-left:10px` }, ...L.map(x => h('span', { class: 'cell ' + (find && x === 'log-x' && (vis || sb) ? 'r' : i ? '' : 'b') }, x)))));
      m.set(t('m', { n: all.size })); if (d === 4) api.done(0);
      if (find) { see.add(sb); if (sb) n.set(t('sb') + ' ' + t('hit'), 'ok'); else n.set(t(vis ? 'hit' : 'q'), 'ng'); if (see.size === 2) api.done(1); } else n.set('');
    }
  });
})();
