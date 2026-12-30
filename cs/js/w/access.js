/* 単元「権限」 */
(() => {
  const { add, h, s, svg, txt, arrow, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.4em' }, m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);
  const tog = (lab, on, fn, name) => h('button', { type: 'button', class: 'btn sm', 'aria-pressed': on ? 'true' : 'false', 'aria-label': name || lab, style: `justify-content:center;padding:8px 4px;${on ? 'background:var(--accsoft);border-color:var(--acc);' : ''}`, onclick: fn }, lab);
  const bx = (g, x, y, w, ht, c, soft) => g.append(s('rect', { x, y, width: w, height: ht, rx: 7, style: `fill:var(${soft});stroke:var(${c});stroke-width:2` }));

  add('rwxbits', (el, t, api) => {
    let m = 0o644; const view = h('div'), L = ['r', 'w', 'x']; el.append(view);
    function draw(u) {
      const o = m.toString(8).padStart(3, '0'), sym = [6, 3, 0].map(k => L.map((c, i) => m >> k & (4 >> i) ? c : '-').join('')).join(''), cols = [0, 1, 2].map(c => h('div', { style: 'text-align:center' }, h('p', { class: 'lbl', style: 'margin:0 0 6px' }, t('c' + c)), h('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px' }, ...L.map((ch, i) => { const bit = 1 << (8 - c * 3 - i), on = !!(m & bit); return tog(on ? ch : '-', on, () => { m ^= bit; draw(1); }, t('c' + c) + ' ' + t(ch)); })), h('b', { class: 'mono', style: 'font-size:22px' }, o[c])));
      const who = [0, 1, 2].map(i => { const b = m >> (6 - i * 3) & 7, a = L.filter((_, k) => b & (4 >> k)).map(c => t(c)); return h('tr', {}, h('th', { style: 'text-align:left' }, t('p' + i)), h('td', { class: b ? '' : 'ng' }, a.length ? a.join('・') : t('none'))); });
      view.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:8px 0' }, ...cols), h('div', { class: 'read' }, rd(t('o'), o), rd(t('s'), sym)), h('table', { class: 't' }, h('tbody', {}, ...who)), msg(!(m & 0o400) && m & 0o044 ? t('odd') : m & 2 ? t('all') : t('m', { a: o })));
      if (!u) return; if (m === 0o640) api.done(0); if (!(m & 0o400) && m & 4) api.done(1); if (m & 2) api.done(2);
    }
    draw();
  });

  add('pathwalk', (el, t, api) => {
    const X = [1, 1, 1], Rr = [1, 1, 1]; const view = h('div'); el.append(view);
    function draw(u) {
      const stop = X.indexOf(0), open = stop < 0, list = X[0] && X[1] && Rr[2], g = svg(480, 96, { 'aria-label': t('aria') }); [0, 1, 2, 3].forEach(i => { const x = 6 + i * 120, reach = stop < 0 || i <= stop, bad = i === stop; bx(g, x, 24, 96, 46, bad ? '--ng' : reach ? '--ok' : '--sub', bad ? '--ngbg' : reach ? '--okbg' : '--soft'); g.append(txt(x + 48, 53, t('f' + i), 'm b')); if (i < 3) { if (stop < 0 || i < stop) g.append(arrow(x + 98, 47, x + 119, 47, 'lng')); else g.append(txt(x + 108, 54, i === stop ? '×' : '', 'm r xl')); } });
      const cell = (A, i, k) => tog(k, !!A[i], () => { A[i] ^= 1; draw(1); }, t('f' + i) + ' ' + t(k));
      view.replaceChildren(g, h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px' }, ...[0, 1, 2].map(i => h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:4px' }, cell(Rr, i, 'r'), cell(X, i, 'x'))), h('span', { class: 'lbl', style: 'text-align:center;align-self:center' }, 'r--')), h('div', { class: 'read' }, rd(t('o1'), t(open ? 'ok' : 'ng'), open ? 'ok' : 'ng'), rd(t('o2'), t(list ? 'ok' : 'ng'), list ? 'ok' : 'ng')), msg(!open ? t('stop', { x: t('f' + stop) }) : list ? t('both') : t('name')));
      if (!u) return; if (!open) api.done(0); if (open && !list) api.done(1);
    }
    draw();
  });

  add('deputy', (el, t, api) => {
    let f = 0, w = 0; const seen = new Set(), view = h('div'); el.append(row(t('f'), pick([[0, t('f0')], [1, t('f1')]], 0, v => { f = +v; draw(1); }).el), row(t('w'), pick([0, 1, 2].map(i => [i, t('w' + i)]), 0, v => { w = +v; draw(1); }).el), view);
    function draw(u) {
      const rec = f ? (w === 0 ? 2 : 0) : 1, st = w !== 1, g = svg(480, 214, { 'aria-label': t('aria') }); bx(g, 4, 82, 82, 46, '--blue', '--bluesoft'); g.append(txt(45, 111, t('u'), 'm b')); bx(g, 142, 82, 118, 46, '--acc', '--accsoft'); g.append(txt(201, 111, t('pg'), 'm b'), arrow(88, 105, 139, 105, 'lna'));
      [['my', !f ? 1 : -1], ['bl', f ? rec : -1], ['st', st ? 1 : 0]].forEach(([k, r], i) => { const y = 10 + i * 72, c = r === 1 ? ['--ok', '--okbg'] : r === -1 ? ['--sub', '--soft'] : r === 2 ? ['--ng', '--ngbg'] : ['--ng', '--card']; bx(g, 368, y, 108, 46, c[0], c[1]); g.append(txt(422, y + 20, t(k), 'm b')); if (r !== -1) { g.append(txt(422, y + 38, t(r === 2 ? 'brk' : r ? 'ok' : 'no'), 'm s b ' + (r === 1 ? 'g' : 'r')), arrow(262, 105, r ? 365 : 330, r ? y + 23 : 105 + (y + 23 - 105) * .66, r === 1 ? 'lng' : 'lnr')); if (!r) g.append(txt(342, 105 + (y + 23 - 105) * .8 + 8, '×', 'm r xl')); g.append(txt(302, i === 0 ? 54 : i === 1 ? 96 : 166, t(k === 'st' ? 'r2' : 'r1'), 'm s')); } });
      view.replaceChildren(g, msg(t(`m${w}${f}`))); if (!u) return; if (f && !w) api.done(0); if (f && w === 1) api.done(1); if (w === 2) { seen.add(f); if (seen.size === 2) api.done(2); }
    }
    draw();
  });

  add('blast', (el, t, api) => {
    const K = [0, 0, 0, 1, 0, 0], view = h('div'); el.append(view);
    function draw(u) {
      const ok = K[0] && K[1], n = K.reduce((a, b) => a + b), D = []; [0, 1, 2, 3, 4, 5].forEach(i => K[i] && D.push(t('h' + i))); if (K[5] && (K[0] || K[2] || K[3])) D.push(t('hx'));
      view.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:6px' }, ...K.map((v, i) => tog((v ? '✓ ' : '') + t('k' + i), !!v, () => { K[i] ^= 1; draw(1); }, t('k' + i)))), h('div', { class: 'read' }, rd(t('job'), t(ok ? 'j1' : 'j0'), ok ? 'ok' : 'ng'), rd(t('dmg'), t('d', { n: D.length }), D.length > 2 ? 'ng' : '')), h('ul', { style: 'min-height:12.6em;margin:0 0 6px;padding-left:1.3em' }, ...(D.length ? D : [t('nz')]).map(x => h('li', {}, x))), msg(t(!ok ? 'm0' : n === 2 ? 'm1' : 'm2')));
      if (!u) return; if (ok && n === 2) api.done(0); if (n === 6) api.done(1); if (ok && n === 3 && K[5]) api.done(2);
    }
    draw();
  });
})();
