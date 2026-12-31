/* 「ファイル」に足した体験 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('linkcount', (el, t, api) => {
    let names, open, blk, L; const view = h('div'), reset = () => { names = ['memo.txt']; open = false; blk = true; L = 's0'; }; reset(); el.append(view); const cnt = () => names.length;
    const act = f => () => { f(); if (!names.length && !open && blk) { blk = false; L = 's5'; } draw(1); };
    function draw(u) {
      const g = svg(480, 200, { 'aria-label': t('aria') }); g.append(txt(6, 18, t('dir'), 's l'), txt(236, 18, t('ino'), 'm s'), txt(474, 18, t('blk'), 'e s')); ['memo.txt', 'copy.txt', 'old.txt'].forEach((n, i) => { const on = names.includes(n), y = 32 + i * 44; g.append(s('rect', { x: 6, y, width: 118, height: 34, rx: 6, class: on ? 'bxb' : 'bxs', style: on ? '' : 'opacity:.35' }), txt(65, y + 22, on ? n : '－', 'm mono')); if (on) g.append(line(124, y + 17, 178, 82, 'lnb')); });
      g.append(s('rect', { x: 178, y: 46, width: 118, height: 72, rx: 8, class: blk ? 'bxa' : 'bxs' }), txt(237, 74, t('i27'), 'm b'), txt(237, 100, t('ln', { n: cnt() }), 'm')); g.append(s('rect', { x: 356, y: 58, width: 118, height: 48, rx: 6, class: blk ? 'bxg' : 'bxs' }), txt(415, 88, t(blk ? 'full' : 'free'), 'm')); if (blk) g.append(line(296, 82, 356, 82, 'lna')); g.append(s('rect', { x: 178, y: 152, width: 118, height: 36, rx: 6, class: open ? 'bxr' : 'bxs', style: open ? '' : 'opacity:.35' }), txt(237, 176, t(open ? 'op' : 'cl'), 'm')); if (open) g.append(line(237, 152, 237, 118, 'lnr'));
      const has = n => names.includes(n), B = (k, on, f, c) => { const b = btn(t(k), act(f), c); if (!on) b.disabled = true; return b; };
      view.replaceChildren(g, h('div', { class: 'row' }, B('b1', has('memo.txt') && !has('copy.txt'), () => { names.push('copy.txt'); L = 's1'; }), B('b2', has('memo.txt') && !has('old.txt'), () => { names[names.indexOf('memo.txt')] = 'old.txt'; L = 's2'; }), B('b3', names.length > 0 && !open, () => { open = true; L = 's3'; }), B('b4', open, () => { open = false; L = names.length ? 's6' : 's5'; }), B('b5', names.length > 0, () => { names.pop(); L = names.length ? 's7' : open ? 's4' : 's5'; if (names.length) api.done(0); if (!names.length && open) api.done(1); }), btn(t('re'), () => { reset(); draw(); })), msg(t(L), L === 's5' ? 'ng' : ''));
    }
    draw();
  });
})();
