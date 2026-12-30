(() => {
  const { add, h, say, inp, btn, cells } = window.CS;
  add('stackw', (el, t, api) => {
    let v = 'TARO', ck = 0, gd = 0; const o = h('div'), m = say(); const f = inp(v, x => { v = x.replace(/[^\x20-\x7e]/g, '').slice(0, 20); draw(); }, { maxlength: 20, 'aria-label': t('in') });
    const set = x => { f.value = x; v = x; draw(); }, tg = (k, fn) => { const b = btn(t(k), () => { const on = fn(); b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', String(!!on)); draw(); }, 'sm'); return b; };
    el.append(h('label', { class: 'sl' }, h('span', {}, t('in')), f), h('div', { class: 'row' }, btn(t('short'), () => set('TARO'), 'sm'), btn(t('long'), () => set('AAAAAAAAAAAAAAAA'), 'sm'), tg('guard', () => gd ^= 1), tg('chk', () => ck ^= 1)), o, m.el); draw();
    function draw() {
      const w = (ck ? v.slice(0, 8) : v).split(''), G = gd ? 4 : 0, mem = Array(8).fill('·').concat(gd ? ['7', 'F', '2', 'C'] : [], ['4', '0', '1', 'A']); w.forEach((c, i) => { if (i < mem.length) mem[i] = c; });
      const blk = (n, a, b, c) => h('div', { style: 'margin:8px 0' }, h('p', { class: 'cap' }, n), cells(mem.slice(a, b), i => a + i < w.length ? (a + i >= 8 ? 'r' : 'b') : c));
      o.replaceChildren(blk(t('buf'), 0, 8, ''), ...(gd ? [blk(t('can'), 8, 12, 'a')] : []), blk(t('ret'), 8 + G, 12 + G, 'g'));
      const cut = ck && v.length > 8, hitG = gd && w.length > 8, hitR = w.length > 8 + G;
      if (cut) { m.set(t('m3'), 'ok'); api.done(2); } else if (hitG) { m.set(t('m2'), 'ok'); api.done(1); } else if (hitR) { m.set(t('m1'), 'ng'); api.done(0); } else m.set(t('m0'));
    }
  });
  add('race', (el, t, api) => {
    let S, lock = 0; const o = h('div'), m = say(), lb = btn(t('lock'), () => { lock ^= 1; lb.classList.toggle('on', !!lock); lb.setAttribute('aria-pressed', String(!!lock)); init(); }, 'sm'), c = h('div', { class: 'row' });
    el.append(h('div', { class: 'row' }, lb, btn(t('reset'), init, 'sm')), o, c, m.el); init();
    function init() { S = { bal: 1000, out: 0, a: { k: 0, r: null }, b: { k: 0, r: null } }; m.set(''); draw(); }
    function step(x) {
      const p = S[x], q = S[x === 'a' ? 'b' : 'a']; if (p.k >= 3) return; if (lock && q.k > 0 && q.k < 3) { m.set(t(x === 'a' ? 'waitb' : 'wait')); return; }
      m.set(''); if (p.k === 0) p.r = S.bal; else if (p.k === 1) { if (p.r < 800) { p.k = 3; m.set(t('short')); draw(); fin(); return; } } else { S.out += 800; S.bal = p.r - 800; } p.k++; draw(); fin();
    }
    function fin() { if (S.a.k < 3 || S.b.k < 3) return; if (S.out > 1000) { m.set(t('bad'), 'ng'); api.done(0); } else { m.set(t('good', { n: S.out }), 'ok'); if (lock) api.done(1); } }
    function draw() { o.replaceChildren(h('p', { style: 'margin:12px 0 4px' }, t('bal') + ' ', h('b', { class: 'mono' }, S.bal + '円'), '　' + t('out') + ' ', h('b', { class: 'mono' }, S.out + '円'))); c.replaceChildren(...['a', 'b'].map(x => { const p = S[x], b = btn(`${t(x)}：${t('s' + p.k)}`, () => step(x), p.k < 3 ? 'primary' : ''); b.disabled = p.k >= 3; return h('div', {}, b, h('p', { class: 'cap', style: 'margin-top:4px' }, p.r === null ? ' ' : t('read', { n: p.r }))); })); }
  });
})();
