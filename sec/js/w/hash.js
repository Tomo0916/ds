(() => {
  const { add, h, say, btn, inp, hex, utf8 } = window.CS;
  add('hashplay', (el, t, api) => {
    const S = window.CS.SHA.sha256, sum = x => utf8(x).reduce((a, b) => a + b, 0) % 65536, O = t('def'), o1 = h('div'), m = say(), hs0 = S(utf8(O));
    const row = (l, a, same) => h('div', { style: 'margin:10px 0' }, h('p', { class: 'lbl' }, l), h('div', { class: 'pre' }, a), h('small', { class: same ? 'ok' : 'ng' }, same ? t('same') : t('diff')));
    const i = inp(O, draw, { 'aria-label': t('now'), maxlength: 60 }); el.append(h('p', { class: 'lbl' }, t('org')), h('div', { class: 'pre' }, O), h('p', { class: 'lbl' }, t('now')), i, o1, m.el, h('p', { class: 'msg sub' }, t('hint'))); draw(O);
    function draw(v) { const hs = S(utf8(v)), d = hs.reduce((a, b, j) => { let x = b ^ hs0[j]; while (x) { a += x & 1; x >>= 1; } return a; }, 0); o1.replaceChildren(row(t('sum'), sum(v), sum(v) === sum(O)), row(t('sha'), hex(hs), d === 0));
      m.set(v === O ? '' : (sum(v) === sum(O) ? t('fooled') + ' ' : '') + t('bits', { n: d }), sum(v) === sum(O) && v !== O ? 'ng' : ''); if (v !== O && sum(v) === sum(O)) api.done(0); if (v.length === O.length && [...v].filter((c, j) => c !== O[j]).length === 1) api.done(1); }
  });
  add('birthday', (el, t, api) => {
    const S = window.CS.SHA.sha256, f = x => { const r = S(utf8(x)); return r[0] * 256 + r[1]; }; let seed = 0; const log = { col: [], pre: [] }, o = h('div'), m = say();
    const B = [btn(t('col'), () => run('col')), btn(t('pre'), () => run('pre'))]; el.append(h('div', { class: 'row' }, ...B), o, m.el);
    /* 何万回も計算するので、少しずつ進めて、画面が固まらないようにする */
    function run(k) {
      seed++; let n = 0; const seen = new Map(), a0 = `target-${seed}`, v0 = f(a0); B.forEach(x => { x.disabled = true; });
      (function go() {
        for (let i = 0; i < 3000; i++) { const b = `${k === 'col' ? 's' : 'p'}${seed}-${n++}`, v = f(b); if (k === 'col' ? seen.has(v) : v === v0) { B.forEach(x => { x.disabled = false; }); show(k, n, k === 'col' ? seen.get(v) : a0, b); return; } if (k === 'col') seen.set(v, b); }
        o.replaceChildren(h('p', { class: 'lbl' }, t('busy', { n: n.toLocaleString() }))); setTimeout(go, 0);
      })();
    }
    function show(k, n, a, b) {
      log[k].push(n); const bar = (l, a2) => h('div', { style: 'margin:10px 0' }, h('p', { class: 'lbl' }, l), ...a2.slice(-5).map(v => h('div', { style: 'display:flex;gap:10px;align-items:center;margin:3px 0' }, h('span', { style: `height:16px;border-radius:4px;background:var(--acc);width:${Math.max(.4, Math.min(100, v / 200000 * 100))}%` }), h('b', { class: 'mono' }, v.toLocaleString()))));
      o.replaceChildren(h('p', { class: 'lbl' }, t('found')), h('div', { class: 'pre' }, `"${a}" / "${b}" → ${f(a).toString(16).padStart(4, '0')}`), h('p', { class: 'lbl' }, t('tries')), bar(t('col'), log.col), bar(t('pre'), log.pre)); if (log.col.length && log.pre.length) { m.set(t('theory')); api.done(0); }
    }
  });
})();
