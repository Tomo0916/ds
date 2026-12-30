(() => {
  const { add, h, s, svg, txt, say, btn } = window.CS;
  add('fraud', (el, t, api) => {
    const g = [0, 0, 0, 0], M = [0, 0, 1, 2], o = h('div'), m = say(); const bs = g.map((_, i) => h('button', { type: 'button', class: 'btn', style: 'text-align:left;justify-content:flex-start', onclick: () => { g[i] ^= 1; draw(); } })); el.append(o, h('div', { style: 'display:grid;gap:6px;margin:8px 0' }, ...bs), m.el); draw();
    function draw() {
      bs.forEach((b, i) => { b.textContent = (g[i] ? '✓ ' : '＋ ') + t('d' + i); b.classList.toggle('on', !!g[i]); b.setAttribute('aria-pressed', String(!!g[i])); }); const cut = [0, 1, 2].map(c => g.some((v, i) => v && M[i] === c)), n = cut.filter(Boolean).length;
      const P = [[260, 34], [96, 190], [424, 190]], G = svg(520, 250, { 'aria-label': [0, 1, 2].map(i => t('c' + i)).join('、') }); G.append(s('polygon', { points: P.map(p => p.join(',')).join(' '), class: n ? 'bxs' : 'bxr' })); P.forEach(([x, y], i) => { G.append(s('circle', { cx: x, cy: y, r: cut[i] ? 13 : 28, class: cut[i] ? 'bxg' : 'bxr' }), txt(x, y + 6, cut[i] ? '✓' : t('c' + i).slice(0, t('c' + i).indexOf('：')).slice(0, 3), 'm b')); });
      o.replaceChildren(G, h('ul', { style: 'margin:0 0 8px;font-size:15px;line-height:1.7' }, ...[0, 1, 2].map(i => h('li', { style: cut[i] ? 'opacity:.55' : '' }, t('c' + i))))); m.set(n === 0 ? t('all') : n === 3 ? t('none') : t('cut', { c: t('c' + cut.indexOf(true)).replace(/：.*/, '') }), n ? 'ok' : 'ng'); if (cut[0]) api.done(0); if (n === 3) api.done(1);
    }
  });
  add('apb', (el, t, api) => {
    let on = 0, room = new Set(), rec = new Set(); const st = h('p', { style: 'margin:10px 0;font-size:16px' }), m = say(), tg = btn(t('on'), () => { on ^= 1; room = new Set(); rec = new Set(); tg.classList.toggle('on', !!on); tg.setAttribute('aria-pressed', String(!!on)); m.set(''); draw(); }, 'sm');
    const enter = k => { if (on && rec.has(k)) { m.set(t('ngin'), 'ng'); return; } room.add(k); rec.add(k); m.set(t('okin'), 'ok'); draw(); }, leave = k => { if (!room.has(k)) return; if (on && !rec.has(k)) { m.set(t('ngout'), 'ng'); api.done(1); return; } if (!on && !rec.has(k)) api.done(0); room.delete(k); rec.delete(k); m.set(t('okout'), 'ok'); draw(); }, c = h('div', { style: 'display:grid;gap:8px' }); el.append(h('div', { class: 'row' }, tg), st, c, m.el); draw();
    function draw() {
      const nm = z => [...z].map(k => t(k)).join('、') || t('none'); st.textContent = t('room', { x: nm(room), y: nm(rec) });
      c.replaceChildren(...['a', 'b'].map(k => { const other = k === 'a' ? 'b' : 'a', L = [btn(t('in'), () => enter(k), 'sm'), btn(t('tail'), () => { room.add(k); m.set(t('tailm'), 'ng'); draw(); }, 'sm'), btn(t('out'), () => leave(k), 'sm'), btn(t('lend'), () => { if (on) { m.set(t('ngin'), 'ng'); return; } room.add(other); m.set(t('lendok'), 'ng'); draw(); }, 'sm')], inn = room.has(k); L[0].disabled = inn && !on; L[1].disabled = inn || !room.size; L[2].disabled = !inn; L[3].disabled = !inn || !rec.has(k) || room.has(other); return h('div', { style: 'border-top:1px solid var(--rule);padding-top:8px' }, h('b', {}, t(k)), h('div', { class: 'row', style: 'margin-top:6px' }, ...L)); }));
    }
  });
})();
