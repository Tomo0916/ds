(() => {
  const { add, h, say, inp, btn, pick } = window.CS;
  /* 本物のHTMLとしては一度も入れない。文字を見て、動いたことにするだけ */
  add('xsstoy', (el, t, api) => {
    let v = '', k = 'raw'; const o = h('div'), m = say(), f = inp('', x => { v = x.slice(0, 60); draw(); }, { maxlength: 60, 'aria-label': t('in') }), set = x => { f.value = x; v = x; draw(); };
    const E = x => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    el.append(pick([['raw', t('raw')], ['esc', t('esc')]], k, x => { k = x; draw(); }).el, h('label', { class: 'sl' }, h('span', {}, t('in')), f), h('div', { class: 'row' }, ...[0, 1, 2, 3].map(i => h('button', { type: 'button', class: 'btn sm', onclick: () => set(t('b' + i)) }, t('b' + i)))), o, m.el); set(t('b0'));
    function draw() {
      const s = /<script/i.test(v), a = /<[a-z]+[^>]*\son\w+\s*=/i.test(v), run = k === 'raw' && (s || a), mk = /[<>&]/.test(v), out = k === 'esc' ? E(v) : v;
      const shown = k === 'esc' ? v : v.replace(/<[a-z/][^>]*>/gi, '').replace(s ? /[^]*/ : /$^/, '');
      o.replaceChildren(h('p', { class: 'cap', style: 'margin-top:12px' }, t('html')), h('p', { class: 'mono', style: 'margin:4px 0;overflow-wrap:anywhere' }, '<p>', h('mark', { style: `background:var(--${run ? 'ngbg' : 'bluesoft'});color:var(--${run ? 'ng' : 'blue'})` }, out), '</p>'), h('p', { class: 'cap' }, t('view')), h('p', { style: 'margin:4px 0;border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;overflow-wrap:anywhere' }, shown || t('none')));
      if (run) { m.set(t('run'), 'ng'); api.done(0); if (!s) api.done(1); } else if (k === 'esc' && mk) { m.set(t('safe'), 'ok'); api.done(2); } else m.set(t(mk ? 'odd' : 'plain'));
    }
  });
})();
