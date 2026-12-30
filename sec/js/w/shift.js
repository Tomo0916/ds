(() => {
  const { add, h, slider, say, btn, pick, inline } = window.CS;
  const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const sh = (x, k) => [...x].map(c => { const i = AZ.indexOf(c); return i < 0 ? c : AZ[(i + k + 260) % 26]; }).join('');
  add('caesar', (el, t, api) => {
    const P = 'THE KEY IS UNDER THE OLD BRIDGE', K = 11, c = sh(P, K), out = h('div', { class: 'pre big' }), m = say();
    const s = slider(t('key'), 0, 25, 1, 0, v => String(v), v => draw(v));
    el.append(h('p', { class: 'lbl' }, t('cipher')), h('div', { class: 'pre big' }, c), s.el, h('p', { class: 'lbl' }, t('plain')), out, m.el); draw(0);
    function draw(v) { out.textContent = sh(c, -v); if (v === K) { m.set(t('ok', { k: K }), 'ok'); api.done(0); } else m.set(t('hint')); }
  });
  /* 対応表の暗号。よく出る文字の順が、実際の英文に近い文を使う */
  add('freq', (el, t, api) => {
    const P = 'THE LETTERS IN A SECRET MESSAGE KEEP THE SAME COUNTS EVEN WHEN THE NAMES OF THE LETTERS ARE CHANGED THE MOST COMMON LETTER IN THE MESSAGE IS OFTEN THE LETTER E';
    const KEY = 'QMXZBGWKRUVYDTNJHLFEASPICO'; const enc = c => { const i = AZ.indexOf(c); return i < 0 ? c : KEY[i]; };
    const C = [...P].map(enc).join(''), truth = {}; [...AZ].forEach(c => { truth[enc(c)] = c; });
    const ENG = 'E12.7T9.1A8.2O7.5I7.0N6.7S6.3H6.1R6.0D4.3L4.0C2.8U2.8M2.4W2.4F2.2G2.0Y2.0P1.9B1.5V1.0K0.8J0.2X0.2Q0.1Z0.1'.match(/[A-Z][\d.]+/g).map(x => [x[0], +x.slice(1)]);
    const cnt = {}; [...C].forEach(c => { if (c !== ' ') cnt[c] = (cnt[c] || 0) + 1; }); const order = Object.entries(cnt).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    let map = {}, cur = order[0][0]; const text = h('div', { class: 'cellg', style: 'gap:2px 0' }), bars = h('div', { class: 'two' }), kb = h('div', { class: 'cellg' }), kb2 = h('div', { class: 'cellg' }), m = say();
    const bar = (list, max, on) => h('div', { style: 'display:flex;gap:2px;align-items:flex-end;height:96px' }, ...list.map(([c, v]) => h('div', { style: 'flex:1;text-align:center;font:12px var(--mono)' }, h('div', { style: `height:${Math.max(2, v / max * 72)}px;background:${on && c === cur ? 'var(--acc)' : on && map[c] ? 'var(--ok)' : 'var(--sub)'};border-radius:3px 3px 0 0` }), c)));
    el.append(text, bars, h('p', { class: 'lbl' }, t('pickc')), kb, h('p', { class: 'lbl' }, t('pickp')), kb2, m.el, h('div', { class: 'row' }, btn(t('top'), () => { map = {}; order.forEach(([c], i) => { map[c] = ENG[i][0]; }); api.done(0); draw(); }, 'primary'), btn(t('clear'), () => { map = {}; draw(); })));
    const cell = (c, cls, on) => h('button', { type: 'button', class: 'cell ' + cls, style: 'border:0;cursor:pointer;min-width:32px;min-height:34px', onclick: on }, c);
    function draw() {
      text.replaceChildren(...C.split(' ').map(w => h('span', { style: 'display:inline-flex;margin-right:14px' }, ...[...w].map(c => h('span', { style: 'display:grid;width:17px;text-align:center;font-family:var(--mono);line-height:1.25' }, h('b', { style: `font-size:17px;${map[c] ? '' : 'opacity:.25'};color:${map[c] && map[c] === truth[c] ? 'var(--ok)' : 'inherit'}` }, map[c] || '·'), h('small', { style: `font-size:12px;color:${c === cur ? 'var(--acctext)' : 'var(--sub)'};font-weight:${c === cur ? 700 : 400}` }, c))))));
      bars.replaceChildren(h('div', {}, h('p', { class: 'lbl' }, t('count')), bar(order, order[0][1], 1)), h('div', {}, h('p', { class: 'lbl' }, t('eng')), bar(ENG.slice(0, order.length), 12.7)));
      kb.replaceChildren(...order.map(([c]) => cell(c, c === cur ? 'k' : map[c] ? 'g' : '', () => { cur = c; draw(); })));
      const used = new Set(Object.values(map)); kb2.replaceChildren(...[...AZ].map(p => cell(p, map[cur] === p ? 'k' : used.has(p) ? 'b' : '', () => { for (const k in map) if (map[k] === p) delete map[k]; map[cur] = p; const nx = order.find(([c]) => !map[c]); if (nx) cur = nx[0]; draw(); })));
      const L = [...C].filter(c => c !== ' '), ok = L.filter(c => map[c] === truth[c]).length, pc = Math.round(ok / L.length * 100); m.set(t('state', { p: pc }) + (pc === 100 ? '　' + t('done') : ''), pc === 100 ? 'ok' : ''); if (pc === 100) api.done(1);
    }
    draw();
  });
  add('keylen', (el, t, api) => {
    const SP = [1e6, 1e9, 9e10, 1e15, 1e18], lab = ['100万', '10億', '900億', '1,000兆', '100京']; const o1 = h('b'), o2 = h('b'), m = say(); let sp = 2;
    const s = slider(t('len'), 8, 256, 8, 40, v => v + ' ' + t('bits'), () => draw());
    const pk = pick(lab.map((x, i) => [i, x]), sp, v => { sp = v; draw(); });
    const sci = x => { const e = Math.floor(Math.log10(x)); return e < 6 ? Math.round(x).toLocaleString('ja-JP') : (x / 10 ** e).toFixed(1) + ' × 10^{' + e + '}'; };
    el.append(s.el, h('p', { class: 'lbl' }, t('speed')), pk.el, h('div', { class: 'read' }, h('span', {}, t('all'), o1), h('span', {}, t('time'), o2)), m.el); draw();
    function draw() {
      const n = 2 ** s.v, sec = n / SP[sp]; o1.innerHTML = inline(sci(n)); const Y = 31557600;
      const f = sec < 1 ? '1' + t('sec') + '以下' : sec < 60 ? Math.round(sec) + t('sec') : sec < 3600 ? Math.round(sec / 60) + t('min') : sec < 86400 ? (sec / 3600).toFixed(1) + t('hour') : sec < Y ? (sec / 86400).toFixed(1) + t('day') : sec < Y * 1.38e10 ? sci(sec / Y) + t('year') : t('age', { n: sci(sec / Y / 1.38e10) });
      o2.innerHTML = inline(f); m.set(s.v === 56 ? t('des') : s.v === 128 ? t('aes') : ''); if (s.v === 56 && sp === 2) api.done(0); if (s.v === 128 && sp === 4) api.done(1);
    }
  });
})();
