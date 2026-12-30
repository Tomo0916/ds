/* モジュールと抽象化：分け方、中身の入れかえ、約束の変更 */
(() => {
  const { add, h, btn, pick, inline } = window.CS;
  const code = (s, hot) => h('pre', { style: `margin:6px 0 0;padding:8px 10px;border-radius:8px;background:${hot ? 'color-mix(in srgb,var(--ngbg) 60%,var(--card))' : 'var(--soft)'};font:13.5px/1.6 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere` }, s);

  add('pieces', (el, t, api) => {
    let w = 0, c = 0; const seen = [new Set(), new Set()], view = h('div');
    const A = [[1, 'rows.append([id, name, math, eng])', 1], [2, 'total = row[2] + row[3]', 2], [3, 'rows.sort(key=lambda r:\n    r[2] + r[3])', 3], [4, 'print(row[1], row[2], row[3])', 4]];
    const B = [[0, 'def name(i): return rows[i][1]\ndef math(i): return rows[i][2]\ndef eng(i):  return rows[i][3]'], [1, 'book.add(id, name, math, eng)'], [2, 'def total(i):\n    return book.math(i) + book.eng(i)'], [3, 'ids.sort(key=total)'], [4, 'print(book.name(i), total(i))']];
    const HIT = [[[1], [1, 2, 3, 4], [1, 2, 3, 4], [2, 3]], [[1], [0, 1], [0], [2]]], MSG = [['same', 'bad', 'bad', 'dup'], ['same', 'two', 'good', 'good']];
    el.append(h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('by')), pick([[0, t('a')], [1, t('b')]], w, v => { w = v; draw(); }).el, h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('chg')), pick([0, 1, 2, 3].map(i => [i, t('c' + i)]), c, v => { c = v; draw(); }).el, view);
    function draw() {
      const L = w ? B : A, H = HIT[w][c]; seen[w].add(c);
      view.replaceChildren(h('div', { class: 'read' }, h('div', {}, h('span', {}, t('n')), h('b', { class: H.length > 1 ? 'ng' : 'ok' }, t('nv', { n: H.length })))),
        h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px' }, ...L.map(([m, src]) => { const hot = H.includes(m); return h('div', { style: `border:2px solid var(${hot ? '--ng' : '--line'});border-radius:12px;padding:10px 12px;${w && !m ? 'grid-column:1/-1;' : ''}` }, h('b', {}, t('m' + m)), hot ? h('b', { class: 'ng', style: 'float:right' }, '✎') : '', w ? h('div', { class: 'lbl', style: 'margin:0' }, `${t('hide')}: ${t('h' + m)}`) : '', code(src, hot)); })),
        h('p', { class: 'msg', 'aria-live': 'polite' }, t(MSG[w][c])));
      if (seen[0].size === 4) api.done(0); if (seen[1].size === 4) api.done(1); if (c === 0 && seen[0].has(0) && seen[1].has(0)) api.done(2);
    }
    draw();
  });

  add('swap', (el, t, api) => {
    let i = 0, u = 0; const view = h('div'), row = (l, p) => h('div', { class: 'row' }, h('span', { class: 'lbl', style: 'min-width:6em' }, l), p.el);
    el.append(row(t('inside'), pick([[0, t('i0')], [1, t('i1')]], i, v => { i = v; draw(); })), row(t('user'), pick([[0, t('u0')], [1, t('u1')]], u, v => { u = v; draw(); })), view);
    function draw() {
      const bad = i && u;
      view.replaceChildren(h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('code')), code(u ? 'next_two = queue._items[:2]' : 'person = queue.get()'), h('p', { class: 'lbl', style: 'margin-bottom:0' }, t('res')),
        bad ? h('div', { style: 'border:2px solid var(--ng);border-radius:10px;padding:8px 12px' }, h('b', { class: 'ng' }, '✗ ' + t('err')), code("TypeError: sequence index must be integer, not 'slice'", true)) : h('div', { style: 'border:2px solid var(--ok);border-radius:10px;padding:8px 12px' }, h('b', { class: 'ok' }, '✓ '), t(u ? 'ok2' : 'ok')),
        h('div', { class: 'read' }, h('div', {}, h('span', {}, t('time')), h('b', { class: i ? 'ok' : '' }, bad ? '—' : t('sec', { n: i ? '0.028' : '3.97' })))), h('p', { class: 'msg', 'aria-live': 'polite', html: t.html('m' + i + u) }));
      if (i && !u) api.done(0); if (bad) api.done(1);
    }
    draw();
  });

  add('compat', (el, t, api) => {
    const K = [0, 1, 0, 1, 0, 1], got = Array(6).fill(null), sc = h('p', { class: 'msg', 'aria-live': 'polite' });
    const list = h('div', { style: 'display:grid;gap:10px' }, ...K.map((k, i) => {
      const note = h('p', { style: 'margin:4px 0 0;font-size:15px;min-height:1.7em' }), p = pick([[1, t('yes')], [0, t('no')]], null, v => { got[i] = v; note.innerHTML = `<b class="${v === k ? 'ok' : 'ng'}">${v === k ? '○' : '×'}</b> ` + t.html('e' + i); upd(); });
      return h('div', { style: 'border:1px solid var(--line);border-radius:12px;padding:10px 12px' }, h('p', { style: 'margin:0 0 6px', html: inline(t('q' + i)) }), p.el, note);
    }));
    const upd = () => { const n = got.filter((v, i) => v === K[i]).length; sc.textContent = t('score', { n }); if (got.every(v => v !== null)) { api.done(0); if (n === 6) api.done(1); } };
    el.append(list, sc); upd();
  });
})();
