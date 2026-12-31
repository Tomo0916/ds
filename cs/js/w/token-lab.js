/* 技術：AIのトークンの、追加の体験。数字の切れ方と、位 */
(() => {
  const { h, pick, slider, btn, rng } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));

  window.CS.add('tokdigit', (el, t, api) => {
    const R = rng(Date.now() % 40009); let m = 'l', a = '1234567', b = '89012', u = false; const view = h('div'); let saw = 0;
    const cut = v => { const o = []; if (m === 'l') for (let i = 0; i < v.length; i += 3) o.push([v.slice(i, i + 3), v.length - Math.min(v.length, i + 3)]); else for (let e = v.length; e > 0; e -= 3) o.unshift([v.slice(Math.max(0, e - 3), e), v.length - e]); return o; };
    const kurai = p => p === 0 ? t('ko0') : t('ko', { n: (10 ** p).toLocaleString('en-US') });
    const row = (v, c) => h('div', { style: 'display:flex;gap:6px;justify-content:flex-end;margin:6px 0;flex-wrap:wrap' }, ...cut(v).map(([x, p]) => h('span', { style: `border:1.5px solid var(${c});border-radius:8px;padding:4px 8px;text-align:center` }, h('b', { style: 'font-family:var(--mono);font-size:1.15em' }, x), h('br'), h('small', {}, kurai(p)))));
    function draw() {
      const A = cut(a), B = cut(b), mn = Math.min(a.length, b.length), E = Q => Q.map(x => x[1]).filter(p => p < mn).join(), same = E(A) === E(B); if (!same) saw = 1;
      view.replaceChildren(row(a, '--acc'), h('p', { class: 's', style: 'text-align:right;margin:0' }, '＋'), row(b, '--blue'), h('div', { class: 'reads' }, read(t('soroi'), t(same ? 'hai' : 'iie'))), h('p', { class: 'msg' }, t(m === 'r' ? 's_r' : same ? 's_l1' : 's_l')));
      if (u && m === 'l' && !same) api.done(0); if (u && m === 'r' && saw) api.done(1);
    }
    const mk = n => String(1 + Math.floor(R() * 9)) + Array.from({ length: n - 1 }, () => Math.floor(R() * 10)).join('');
    el.append(pick([['l', t('l')], ['r', t('r')]], m, v => { u = true; m = v; draw(); }).el, slider(t('keta'), 3, 9, 1, 7, v => t('ketan', { n: v }), v => { u = true; a = mk(v); draw(); }).el, slider(t('keta2'), 3, 9, 1, 5, v => t('ketan', { n: v }), v => { u = true; b = mk(v); draw(); }).el, view); draw();
  });
})();
