(() => {
  const { add, h, say, inp, btn, pick } = window.CS;
  add('sqltoy', (el, t, api) => {
    const R = [['r0', 120, 1], ['r1', 90, 1], ['r2', 5000, 0]]; let v = '', mode = 'join'; const o = h('div'), m = say(), f = inp('', x => { v = x.slice(0, 40); draw(); }, { maxlength: 40, 'aria-label': t('in') });
    const set = x => { f.value = x; v = x; draw(); }; el.append(pick([['join', t('join')], ['bind', t('bind')]], mode, x => { mode = x; draw(); }).el, h('label', { class: 'sl' }, h('span', {}, t('in')), f), h('div', { class: 'row' }, ...[0, 1, 2].map(i => btn(t('b' + i), () => set(t('b' + i)), 'sm'))), o, m.el); set(t('b0'));
    /* おもちゃの読み取り：引用符の数と、「OR 値=値」の形だけを見る */
    function run() { if (mode === 'bind') return R.filter(r => r[2] && t(r[0]) === v); if ((v.match(/'/g) || []).length % 2) return null; const x = /^([^']*)'\s*or\s*'([^']*)'\s*=\s*'([^']*)$/i.exec(v); if (x) return x[2] === x[3] ? R : R.filter(r => r[2] && t(r[0]) === x[1]); if (v.includes("'")) return null; return R.filter(r => r[2] && t(r[0]) === v); }
    function draw() {
      const q = mode === 'join' ? ["SELECT * FROM item WHERE open=1 AND name='", h('mark', { style: 'background:var(--ngbg);color:var(--ng)' }, v), "'"] : ['SELECT * FROM item WHERE open=1 AND name=', h('mark', { style: 'background:var(--okbg);color:var(--ok)' }, '?')], r = run();
      o.replaceChildren(h('p', { class: 'cap', style: 'margin-top:12px' }, t('sql')), h('p', { class: 'mono', style: 'overflow-wrap:anywhere;margin:4px 0' }, ...q), ...(mode === 'bind' ? [h('p', { class: 'cap' }, t('val')), h('p', { class: 'mono', style: 'margin:4px 0' }, h('mark', { style: 'background:var(--bluesoft);color:var(--blue)' }, v))] : []), h('p', { class: 'cap' }, t('res')), r && r.length ? h('div', { class: 'scroll' }, h('table', { class: 't' }, h('tr', {}, h('th', {}, t('n')), h('th', {}, t('p')), h('th', {}, t('st'))), ...r.map(x => h('tr', {}, h('td', {}, t(x[0])), h('td', {}, String(x[1])), h('td', {}, h('span', { class: 'cell ' + (x[2] ? 'g' : 'r') }, t(x[2] ? 'pub' : 'hid'))))))) : h('p', {}, r ? t('none') : '—'));
      if (!r) { m.set(t('err'), 'ng'); if (v === t('b1')) api.done(0); } else if (r.length === 3) { m.set(t('all'), 'ng'); api.done(1); } else if (mode === 'bind') { m.set(t('ok'), 'ok'); if (/'/.test(v) && /or/i.test(v)) api.done(2); } else m.set('');
    }
  });
})();
