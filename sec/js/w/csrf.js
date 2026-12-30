(() => {
  const { add, h, say, slider, btn } = window.CS;
  add('clickj', (el, t, api) => {
    let ready = 0, op = 0, dn = 0; const o = h('div', { style: 'position:relative;height:210px;margin:12px 0;border:2px solid var(--line);border-radius:12px;overflow:hidden' }), m = say(), P = 'position:absolute;left:50%;top:120px;transform:translateX(-50%);min-width:150px;';
    const press = () => { if (dn) m.set(t('denied'), 'ok'); else m.set(t('pressed'), 'ng'); };
    const base = h('div', { style: 'position:absolute;inset:0;background:var(--accsoft);padding:16px;text-align:center' }, h('b', { style: 'font-size:18px' }, t('bait')), h('button', { type: 'button', class: 'btn primary', style: P, onclick: press }, t('baitb')));
    const top = h('div', { style: 'position:absolute;inset:0;background:var(--card);padding:16px;text-align:center' }, h('b', { style: 'font-size:18px' }, t('real')), h('button', { type: 'button', class: 'btn', style: P + 'border-color:var(--ng);color:var(--ng)', onclick: press }, t('realb')));
    o.append(base, top); const sl = slider(t('op'), 0, 100, 10, 0, v => v + '%', v => { op = v; draw(); }), d = btn(t('deny'), () => { dn ^= 1; d.classList.toggle('on', !!dn); d.setAttribute('aria-pressed', String(!!dn)); draw(); }, 'sm'); el.append(sl.el, h('div', { class: 'row' }, d), o, m.el); ready = 1; draw();
    function draw() { if (!ready) return; top.style.opacity = op / 100; top.style.display = dn ? 'none' : ''; if (dn) { m.set(t('denied'), 'ok'); api.done(1); } else if (op >= 40) { m.set(t('shown'), 'ng'); api.done(0); } else m.set(t('hid')); }
  });
})();
