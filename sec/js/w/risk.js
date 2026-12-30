(() => {
  const { add, h, say, slider, pick } = window.CS;
  add('ale', (el, t, api) => {
    const AV = [500, 1000, 2000, 5000, 10000], EF = [.1, .25, .5, .75, 1], AR = [.05, .1, .2, .5, 1, 2], CO = [10, 30, 50, 100, 200, 500], CU = [.2, .5, .8, .9]; const v = [2, 2, 2, 2, 2]; let ready = 0; const y = n => t('yen', { n: n.toLocaleString('en-US') }), o = h('div', { class: 'scroll' }), m = say();
    const S = [['av', AV, x => y(x)], ['ef', EF, x => x * 100 + '%'], ['aro', AR, x => x >= 1 ? t('y1', { n: x }) : t('yn', { n: Math.round(1 / x) })], ['cost', CO, x => y(x)], ['cut', CU, x => x * 100 + '%']]; S.forEach(([k, A, f], i) => el.append(slider(t(k), 0, A.length - 1, 1, v[i], n => f(A[n]), n => { v[i] = n; draw(); }).el)); el.append(o, m.el); ready = 1; draw();
    function draw() { if (!ready) return; const r = x => Math.round(x * 10) / 10, sle = AV[v[0]] * EF[v[1]], a = sle * AR[v[2]], b = a * (1 - CU[v[4]]), net = r(a - b - CO[v[3]]); o.replaceChildren(h('table', { class: 't' }, ...[['sle', r(sle)], ['ale', r(a)], ['ale2', r(b)], ['net', net]].map(([k, x]) => h('tr', {}, h('th', {}, t(k)), h('td', { class: 'mono' }, (k === 'net' && x > 0 ? '+' : '') + y(x)))))); m.set(t(net > 0 ? 'gain' : 'loss', { n: Math.abs(net).toLocaleString('en-US') }), net > 0 ? 'ok' : 'ng'); api.done(net > 0 ? 0 : 1); }
  });
  add('rmat', (el, t, api) => {
    const at = {}; let k = 0; const o = h('div'), m = say(), pk = pick([0, 1, 2, 3].map(i => [i, t('r' + i)]), 0, v => { k = v; }), C = [['g', 'g', 'a'], ['g', 'a', 'r'], ['a', 'r', 'r']]; el.append(pk.el, o, m.el); draw();
    function draw() {
      o.replaceChildren(h('p', { class: 'cap', style: 'margin:12px 0 4px' }, t('y') + ' ↑'), h('div', { style: 'display:grid;grid-template-columns:30px repeat(3,1fr);gap:5px;max-width:460px' }, ...[2, 1, 0].flatMap(y => [h('span', { style: 'align-self:center' }, t(['lo', 'md', 'hi'][y])), ...[0, 1, 2].map(x => { const in0 = Object.keys(at).filter(i => at[i][0] === x && at[i][1] === y); return h('button', { type: 'button', class: 'cell ' + C[y][x], style: 'border:0;cursor:pointer;min-height:62px;font-weight:700;font-size:16px', 'aria-label': `${t(['lo', 'md', 'hi'][x])} ${t(['lo', 'md', 'hi'][y])}`, onclick: () => { at[k] = [x, y]; for (let i = 0; i < 4; i++) if (!at[i]) { k = i; pk.set(i); break; } draw(); } }, in0.map(i => '①②③④'[i]).join(' ')); })]), h('span'), ...['lo', 'md', 'hi'].map(x => h('span', { style: 'text-align:center' }, t(x)))), h('p', { class: 'cap' }, t('x') + ' →'), h('ol', { style: 'font-size:14.5px;line-height:1.7' }, ...[0, 1, 2, 3].map(i => h('li', {}, t('r' + i)))));
      if (Object.keys(at).length === 4) { const top = Object.keys(at).sort((a, b) => (at[b][0] + 1) * (at[b][1] + 1) - (at[a][0] + 1) * (at[a][1] + 1))[0]; m.set(t('done') + ' ' + t('top', { t: t('r' + top) }), 'ok'); api.done(0); }
    }
  });
})();
