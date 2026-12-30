(() => {
  const { add, h, say, pick } = window.CS;
  add('seg', (el, t, api) => {
    let k = 'flat', at = -1; const seen = new Set(), o = h('div'), m = say(); const pk = pick(['flat', 'dept', 'micro'].map(x => [x, t(x)]), k, v => { k = v; draw(); }); el.append(pk.el, o, m.el); draw();
    function reach(i) { return Array.from({ length: 24 }, (_, j) => j !== i && (k === 'flat' || (k === 'dept' ? (j / 6 | 0) === (i / 6 | 0) : j === (i + 5) % 24 || j === (i + 11) % 24))); }
    function draw() {
      const r = at < 0 ? [] : reach(at);
      o.replaceChildren(h('div', { style: `display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:${k === 'flat' ? 0 : 10}px;margin:12px 0` }, ...[0, 1, 2, 3].map(g => h('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px;border:2px solid ' + (k === 'flat' ? 'transparent' : 'var(--line)') + ';border-radius:10px' }, ...[0, 1, 2, 3, 4, 5].map(c => { const j = g * 6 + c; return h('button', { type: 'button', class: 'cell ' + (j === at ? 'k' : r[j] ? 'r' : 'g'), style: 'border:0;cursor:pointer;padding:9px 0', 'aria-label': 'PC ' + (j + 1), onclick: () => { at = j; draw(); } }, String(j + 1)); })))));
      if (at < 0) m.set(t('hint')); else { m.set(t('m', { n: r.filter(Boolean).length }) + ' ' + t('m' + k), k === 'flat' ? 'ng' : k === 'micro' ? 'ok' : ''); seen.add(k); if (seen.size === 3) api.done(0); }
    }
  });
  add('zt', (el, t, api) => {
    const K = ['in', 'mfa', 'dev', 'usual', 'need'], v = { in: 1, mfa: 1, dev: 1, usual: 1, need: 1 }, c = h('div', { class: 'row' }), a = h('div'), b = h('div'); el.append(c, a, b);
    const bs = K.map(k => h('button', { type: 'button', class: 'btn sm', onclick: () => { v[k] ^= 1; draw(); } })); c.append(...bs); draw();
    function draw() {
      bs.forEach((x, i) => { const on = v[K[i]]; x.textContent = (on ? '✓ ' : '× ') + t(K[i]); x.classList.toggle('on', !!on); x.setAttribute('aria-pressed', String(!!on)); });
      const z = !v.mfa ? 1 : !v.dev ? 2 : !v.need ? 3 : !v.usual ? 4 : 0, row = (n, s, w) => [h('p', { class: 'cap', style: 'margin-top:12px' }, t(n)), h('p', { style: 'margin:4px 0' }, h('span', { class: 'cell ' + (s === 'ok' ? 'g' : s === 'ng' ? 'r' : 'a'), style: 'margin-right:8px;padding:5px 10px' }, t(s)), t(w))];
      a.replaceChildren(...row('old', v.in ? 'ok' : 'ng', v.in ? 'r1' : 'r2')); b.replaceChildren(...row('zt', z === 0 ? 'ok' : z === 4 ? 'more' : 'ng', 'z' + z));
      if (v.in && z && z < 4) api.done(0); if (!v.in && !z) api.done(1);
    }
  });
})();
