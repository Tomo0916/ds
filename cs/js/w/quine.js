/* 講座「自分を書き出すプログラム：自分のことを、自分で言う」 */
(() => {
  const { add, h, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const code = (...x) => h('pre', { style: 'margin:6px 0 12px;padding:12px;background:var(--soft);border-radius:10px;font-family:var(--mono);font-size:14.5px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;max-height:190px;overflow:auto', tabindex: 0 }, ...x);

  add('quinetry', (el, t, api) => {
    let m = 0, n = 0, P = 'print("あ")', O = 'あ'; const view = h('div'), reset = () => { n = 0; P = 'print("あ")'; O = 'あ'; draw(); }; el.append(row(t('m'), pick([0, 1].map(i => [i, t('m' + i)]), m, v => { m = +v; draw(); if (m) api.done(1); }).el), view);
    function draw() {
      const D = "s = 's = %r\\nprint(s %% s)'\n", M = 'print(s % s)', seg = () => [h('b', { style: 'color:var(--blue)' }, D), h('b', { style: 'color:var(--acctext,var(--acc))' }, M)], p = m ? D + M : P, o = m ? D + M : O, b = btn(t('add'), () => { O = P; P = 'print(' + JSON.stringify(P) + ')'; n++; draw(); if (n >= 4) api.done(0); }, 'primary'); b.disabled = n >= 7;
      view.replaceChildren(h('p', { class: 'lbl' }, t('prog')), code(...(m ? seg() : [P])), h('p', { class: 'lbl' }, t('out')), code(...(m ? seg() : [O])), m ? '' : h('div', { class: 'row' }, b, btn(t('re'), reset, 'sm')), h('div', { class: 'read' }, rd(t('len'), t('ch', { n: p.length })), rd(t('rl'), t('ch', { n: o.length }), p === o ? 'ok' : 'ng')), msg(t(m ? 's3' : n >= 4 ? 's2' : n ? 's1' : 's0'), m ? 'ok' : ''));
    }
    draw();
  });

  add('selfcount', (el, t, api) => {
    let w = 0, n = 5, H = []; const K = '〇一二三四五六七八九', num = v => { const a = Math.floor(v / 10), b = v % 10; return (a > 1 ? K[a] : '') + (a ? '十' : '') + (b || !a ? K[b] : ''); }, two = new Set(), view = h('div'), sl = slider(t('n'), 1, 40, 1, n, v => num(+v), v => { n = +v; H = []; draw(1); }); el.append(row(t('w'), pick([0, 1, 2].map(i => [i, t('w' + i)]), w, v => { w = +v; H = []; draw(); }).el), view, sl.el); const tried = new Set();
    function draw(u) {
      const T = t('c' + w, { n: '\u0000' }).split('\u0000'), S = T[0] + num(n) + T[1], L = [...S].length, ok = L === n, loop = H.length > 3; if (ok && w === 1) two.add(n);
      view.replaceChildren(h('p', { 'aria-label': t('aria'), style: `font-size:20px;font-weight:700;padding:16px;margin:12px 0;border-radius:12px;border:2px solid var(${ok ? '--ok' : '--line'});background:var(--soft);min-height:92px` }, T[0], h('span', { style: 'color:var(--acctext,var(--acc))' }, num(n)), T[1]), h('div', { class: 'read' }, rd(t('say'), t('ch', { n })), rd(t('real'), t('ch', { n: L }), ok ? 'ok' : 'ng')), h('div', { class: 'row' }, btn(t('re'), () => { H.push(n); n = L; sl.set(n); draw(1); }, 'primary')), msg(t(ok ? two.size === 2 && w === 1 ? 's3' : 's1' : loop ? 's2' : 's0'), ok ? 'ok' : '')); if (!u) return; if (two.size === 2) api.done(0); if (w === 2) { tried.add(n); if (loop || tried.size > 12) api.done(1); }
    }
    draw();
  });

  add('trustchain', (el, t, api) => {
    let cs, cb, ls, lb, st, f, hid; const view = h('div'); el.append(view); const reset = () => { cs = cb = ls = lb = 0; st = 's0'; f = null; hid = 0; draw(); };
    function draw() {
      const box = (k, v, src) => h('div', { style: `border:2.5px ${src ? 'solid' : 'solid'} var(${v ? '--ng' : '--ok'});border-radius:${src ? 4 : 16}px;padding:12px 10px;text-align:center;background:var(${v ? '--ngbg' : '--card'})` }, h('div', { style: 'font-weight:700;font-size:14.5px' }, t(k)), h('b', { class: v ? 'ng' : 'ok', style: 'font-size:14px' }, t(v ? 'ng' : 'ok'))), ar = h('div', { style: 'grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;text-align:center;color:var(--sub);font-size:20px;line-height:1' }, h('span', {}, '↓'), h('span', {}, '↓'));
      const B = (k, f2, off) => { const b = btn(t(k), () => { f = null; f2(); draw(); }, ''); b.disabled = !!off; b.style.textAlign = 'left'; return b; };
      view.replaceChildren(h('div', { role: 'img', 'aria-label': `${t('aria')}。${[['cs', cs], ['cb', cb], ['ls', ls], ['lb', lb]].map(([k, v]) => t(k) + '：' + t(v ? 'ng' : 'ok')).join('、')}`, style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;margin:12px 0' }, box('cs', cs, 1), box('ls', ls, 1), ar, box('cb', cb), box('lb', lb)),
        h('div', { style: 'display:grid;gap:8px' }, B('b0', () => { cs = 1; st = 's1'; }, cs), B('b1', () => { const was = cb; cb = cs || cb ? 1 : 0; st = cs ? 's2' : was ? 's4' : 's6'; }), B('b2', () => { cs = 0; st = 's3'; }, !cs), B('b3', () => { lb = cb; st = cb ? 's5' : 's6'; if (cb && !cs) { api.done(0); hid = 1; } }), B('b4', () => { const good = cs; f = good === cb ? 'f0' : 'f1'; if (f === 'f1' && !cs && lb) api.done(1); }, cs), btn(t('re'), reset, 'sm')), msg(t(f || st), f === 'f1' || st === 's4' || st === 's5' ? 'ng' : ''));
    }
    reset();
  });
})();
