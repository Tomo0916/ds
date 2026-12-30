/* 技術の紹介「2038年問題」 */
(() => {
  const { add, h, btn, pick } = window.CS;
  add('clock32', (el, t, api) => {
    const MAX = 2 ** 31 - 1; let v = Math.floor(Date.now() / 1000), wide = false, near = false;
    const out = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite' });
    const p2 = n => String(n).padStart(2, '0');
    const f = (sec, off) => { const d = new Date((sec + off) * 1000); return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())}`; };
    el.append(pick([[false, t('b32')], [true, t('b64')]], wide, x => { wide = x; if (!wide && v > MAX) v = v - 2 ** 32; msg.textContent = ''; draw(); }).el, out,
      h('div', { class: 'row' }, btn(t('now'), () => { v = Math.floor(Date.now() / 1000); near = false; msg.textContent = ''; draw(); }), btn(t('near'), () => { v = MAX - 3; near = true; msg.textContent = ''; draw(); }), btn(t('p1'), step, 'primary')), msg);
    function step() {
      const over = v === MAX;
      v = over && !wide ? -(2 ** 31) : v + 1;
      if (over) { msg.className = 'msg ' + (wide ? 'ok' : 'ng'); msg.textContent = t(wide ? 'fine' : 'back'); if (near) api.done(wide ? 1 : 0); }
      draw();
    }
    function draw() {
      const b = BigInt.asUintN(wide ? 64 : 32, BigInt(v)).toString(2).padStart(wide ? 64 : 32, '0');
      out.replaceChildren(h('p', { class: 'lbl' }, wide ? t('b64') : t('bits')),
        h('div', { class: 'cellg', style: 'gap:2px' }, ...b.match(/.{8}/g).map(x => h('span', { class: 'cell ' + (x === b.slice(0, 8) && b[0] === '1' ? 'r' : '') }, x))),
        h('p', { class: 'read' }, h('span', {}, t('sec'), h('b', {}, v.toLocaleString('en-US').replace('-', '−')))),
        h('table', { class: 't' }, h('tr', {}, h('th', {}, t('utc')), h('td', { class: 'mono' }, f(v, 0))), h('tr', {}, h('th', {}, t('jst')), h('td', { class: 'mono' }, f(v, 9 * 3600)))));
    }
    draw();
  });
})();
