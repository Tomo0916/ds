/* 単元「同時に動かすときの事故」 */
(() => {
  const { add, h, svg, txt, box, btn } = window.CS;
  /* 手順の並びを2列でかく。cur[k] は次に実行する手順、stuck[k] は待っているとき true */
  function lanes(names, steps, cur, stuck, note) {
    const n = Math.max(steps[0].length, steps[1].length), g = svg(480, 40 + n * 42, { 'aria-label': names.join(' / ') });
    [0, 1].forEach(k => { const x = k * 244; g.append(txt(x + 117, 18, names[k], 'm b')); steps[k].forEach((l, i) => { const y = 32 + i * 42, now = i === cur[k]; g.append(box(x + 1, y, 234, 34, i < cur[k] ? 'bxg' : now ? (stuck[k] ? 'bxr' : 'bxa') : 'bxs', 7), txt(x + 10, y + 22, `${i + 1}. ${l}`, now ? 'b' : i < cur[k] ? '' : 's', { style: 'font-size:13.5px' })); if (note && note[k][i]) g.append(txt(x + 226, y + 22, note[k][i], 'e mono b')); }); });
    return g;
  }
  add('race', (el, t, api) => {
    let lock = false, x, reg, cur, own, msg, waited, note; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:1.7em' }), extra = h('div');
    const ck = h('input', { type: 'checkbox', onchange: () => { lock = ck.checked; init(); } }), S = () => lock ? ['acq', 'rd', 'ad', 'wr', 'rel'] : ['rd', 'ad', 'wr'];
    const b1 = btn(t('go1'), () => go(0), 'primary'), b2 = btn(t('go2'), () => go(1), 'primary');
    el.append(h('label', { class: 'sl', style: 'grid-template-columns:auto 1fr' }, ck, t('lock')), h('div', { class: 'row' }, b1, b2, btn(t('reset'), init, 'sm'), btn(t('all'), all, 'sm')), view, m, extra);
    function init() { x = 0; reg = [null, null]; cur = [0, 0]; own = -1; msg = ''; waited = false; note = [[], []]; extra.replaceChildren(); draw(); }
    function go(k) {
      const L = S(), o = L[cur[k]]; msg = ''; if (!o) return;
      if (o === 'acq') { if (own >= 0) { msg = `<b class="ng">${t('wait')}</b>`; waited = true; return draw(k); } own = k; }
      if (o === 'rd') { reg[k] = x; note[k][cur[k]] = x; } if (o === 'ad') { reg[k]++; note[k][cur[k]] = reg[k]; } if (o === 'wr') { x = reg[k]; note[k][cur[k]] = x; } if (o === 'rel') own = -1;
      cur[k]++; if (cur[0] === L.length && cur[1] === L.length) { msg = x === 2 ? `<b class="ok">${t('ok')}</b>` : `<b class="ng">${t('ng')}</b>`; if (x === 1) api.done(0); if (lock && waited) api.done(2); } draw();
    }
    function draw(st) {
      const L = S().map(k => t(k)), v = q => q === null ? '—' : q; b1.disabled = cur[0] === L.length; b2.disabled = cur[1] === L.length;
      view.replaceChildren(h('p', { class: 'read' }, h('span', {}, t('mem'), h('b', {}, x)), h('span', {}, `${t('t1')} ${t('reg')}`, h('b', {}, v(reg[0]))), h('span', {}, `${t('t2')} ${t('reg')}`, h('b', {}, v(reg[1]))), lock ? h('span', {}, own < 0 ? t('free') : t('own', { n: t(own ? 't2' : 't1') })) : null), lanes([t('t1'), t('t2')], [L, L], cur, [st === 0, st === 1], note)); m.innerHTML = msg;
    }
    function all() {
      const R = []; for (let b = 0; b < 64; b++) { const q = b.toString(2).padStart(6, '0'); if (q.split('1').length !== 4) continue; let y = 0; const r = [0, 0], c = [0, 0]; for (const d of q) { const k = +d; if (c[k] === 0) r[k] = y; else if (c[k] === 1) r[k]++; else y = r[k]; c[k]++; } R.push([q, y]); }
      const g = svg(480, Math.ceil(R.length / 2) * 38, { 'aria-label': t('sum', { n: R.length, k: R.filter(r => r[1] === 2).length }) }); R.forEach(([q, y], i) => { const X = 24 + (i % 2) * 240, Y = (i >> 1) * 38; [...q].forEach((d, j) => g.append(box(X + j * 21, Y + 2, 19, 26, d === '0' ? 'bxa' : 'bxb', 4), txt(X + j * 21 + 9.5, Y + 20, +d + 1, 'm mono b', { style: 'font-size:12px' }))); g.append(txt(X + 134, Y + 21, 'x=' + y, 'b mono ' + (y === 2 ? 'g' : 'r'))); });
      extra.replaceChildren(h('p', { class: 'msg', html: '<b>' + t.html('sum', { n: R.length, k: R.filter(r => r[1] === 2).length }) + '</b>' }), g); api.done(1);
    }
    init();
  });
  add('dead', (el, t, api) => {
    let same = false, cur, own, msg; const view = h('div'), m = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' });
    const ck = h('input', { type: 'checkbox', onchange: () => { same = ck.checked; init(); } }), O = k => k && !same ? ['B', 'A'] : ['A', 'B'];
    const b1 = btn(t('go1'), () => go(0), 'primary'), b2 = btn(t('go2'), () => go(1), 'primary');
    el.append(h('label', { class: 'sl', style: 'grid-template-columns:auto 1fr' }, ck, t('order')), h('div', { class: 'row' }, b1, b2, btn(t('reset'), init, 'sm')), view, m);
    function init() { cur = [0, 0]; own = { A: -1, B: -1 }; msg = ''; draw(); }
    const stuck = k => cur[k] < 2 && own[O(k)[cur[k]]] === 1 - k;
    function go(k) {
      msg = ''; if (cur[k] > 3) return; const c = cur[k];
      if (c < 2) { const L = O(k)[c]; if (stuck(k)) msg = t.html('wait', { k: t(k ? 's2' : 's1'), n: L }); else { own[L] = k; cur[k]++; } } else { if (c === 3) own.A = own.B = -1; cur[k]++; }
      if (stuck(0) && stuck(1)) { msg = `<b class="ng">${t('dead')}</b>`; api.done(0); } if (cur[0] === 4 && cur[1] === 4) { msg = `<b class="ok">${t('ok')}</b>`; if (same) api.done(1); } draw();
    }
    function draw() {
      const st = k => [...O(k).map(n => t('get', { n })), t('work'), t('rel')], w = L => own[L] < 0 ? t('free') : t('have', { n: t(own[L] ? 's2' : 's1') }); b1.disabled = cur[0] === 4; b2.disabled = cur[1] === 4;
      view.replaceChildren(h('p', { class: 'read' }, h('span', {}, t('la'), h('b', { style: 'font-size:16px' }, w('A'))), h('span', {}, t('lb'), h('b', { style: 'font-size:16px' }, w('B')))), lanes([t('t1'), t('t2')], [st(0), st(1)], cur, [stuck(0), stuck(1)])); m.innerHTML = msg;
    }
    init();
  });
})();
