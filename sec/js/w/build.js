(() => {
  const { add, h, say, btn } = window.CS;
  add('fuzz', (el, t, api) => {
    const found = new Set(); let total = 0, k = 0; const m = say(), o = h('div'), N = ['8', '17', '20', '45', '63'];
    /* おもちゃの関数：どの入力で止まるか（-1: 止まらない） */
    const crash = s => s === '' ? 0 : /^-\d+$/.test(s) ? 1 : /^\d{9,}$/.test(s) ? 2 : -1;
    const rand = () => { const n = Math.random() < .06 ? 0 : 1 + Math.floor(Math.random() * 12), C = Math.random() < .35 ? '0123456789' : '0123456789-abcXYZ#$%& '; return Array.from({ length: n }, (_, i) => i === 0 && Math.random() < .05 ? '-' : C[Math.floor(Math.random() * C.length)]).join(''); };
    const run = n => { total += n; for (let i = 0; i < n; i++) { const c = crash(rand()); if (c >= 0) found.add(c); } o.replaceChildren(...[0, 1, 2].map(i => h('span', { class: 'cell ' + (found.has(i) ? 'r' : ''), style: 'margin:0 6px 6px 0;display:inline-block;padding:5px 10px' }, found.has(i) ? t('e' + i) : '？'))); if (found.size === 3) { m.set(t('all'), 'ok'); api.done(0); } else m.set(found.size ? t('bad', { n: total, k: found.size, e: t('e' + [...found][0]) }) : t('none', { n: total }), found.size ? 'ng' : ''); };
    el.append(h('p', { class: 'mono' }, t('code')), h('div', { class: 'row' }, btn(t('n1'), () => { const v = N[k++ % 5]; m.set(t('ok', { v, r: t(+v < 18 ? 'kid' : 'adult') }), 'ok'); }), btn(t('n2'), () => run(100), 'primary'), btn(t('n3'), () => run(1000))), o, m.el);
  });
})();
