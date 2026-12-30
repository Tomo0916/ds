(() => {
  const { add, h, inline } = window.CS;
  add('cookie', (el, t, api) => {
    const v = { sec: 0, http: 0, same: 0 }, K = ['sec', 'http', 'same'], hd = h('p', { class: 'mono', style: 'overflow-wrap:anywhere;margin:10px 0' }), o = h('div');
    const bs = K.map(k => h('button', { type: 'button', class: 'btn sm', onclick: () => { v[k] ^= 1; draw(); } })); el.append(h('div', { class: 'row' }, ...bs), hd, o); draw();
    function draw() {
      bs.forEach((b, i) => { const on = v[K[i]]; b.textContent = (on ? '✓ ' : '＋ ') + t(K[i]); b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', String(!!on)); });
      hd.textContent = 'Set-Cookie: sid=a9F3…; Path=/' + K.filter(k => v[k]).map(k => '; ' + t(k)).join('');
      o.replaceChildren(...K.map((k, i) => h('div', { style: 'border-top:1px solid var(--rule);padding:10px 0' }, h('p', { style: 'margin:0 0 4px' }, h('span', { class: 'cell ' + (v[k] ? 'g' : 'r'), style: 'margin-right:8px' }, t(v[k] ? 'good' : 'bad')), h('b', {}, t('a' + i))), h('p', { class: 'cap', style: 'margin:0', html: inline(t((v[k] ? 'ok' : 'ng') + i)) }))));
      if (K.every(k => v[k])) api.done(0);
    }
  });
})();
