/* 単元「文字コードとUTF-8」の体験ツール */
(() => {
  const { add, h, btn, bin } = window.CS;
  const hex = (v, n) => v.toString(16).toUpperCase().padStart(n || 2, '0');
  function enc(cp) {
    if (cp < 0x80) return [cp];
    if (cp < 0x800) return [0xC0 | cp >> 6, 0x80 | cp & 63];
    if (cp < 0x10000) return [0xE0 | cp >> 12, 0x80 | cp >> 6 & 63, 0x80 | cp & 63];
    return [0xF0 | cp >> 18, 0x80 | cp >> 12 & 63, 0x80 | cp >> 6 & 63, 0x80 | cp & 63];
  }
  const need = b => b < 0x80 ? 1 : b >> 5 === 6 ? 2 : b >> 4 === 14 ? 3 : b >> 3 === 30 ? 4 : 0;
  function dec(bs) { /* 読めないところは U+FFFD にして、次の先頭から読む */
    let o = '', bad = 0;
    for (let i = 0; i < bs.length;) {
      const n = need(bs[i]); let k = 1;
      if (n) while (k < n && i + k < bs.length && bs[i + k] >> 6 === 2) k++;
      if (n && k === n) { let c = n === 1 ? bs[i] : bs[i] & (0xFF >> (n + 1)); for (let j = 1; j < n; j++) c = c << 6 | bs[i + j] & 63; o += String.fromCodePoint(c); i += n; }
      else { if (!n) while (i + k < bs.length && bs[i + k] >> 6 === 2) k++; o += '\uFFFD'; bad++; i += k; }
    }
    return [o, bad];
  }

  const PRE = ['A', 'é', 'あ', '漢', 'မ', '😀'];
  add('utf8', (el, t, api) => {
    const seen = new Set(), out = h('div'), inp = h('input', { type: 'text', class: 'in', style: 'width:5em', value: 'あ', 'aria-label': t('in') });
    inp.addEventListener('input', () => { if (inp.value) draw(true); });
    el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('in')), inp, ...PRE.map(c => btn(c, () => { inp.value = c; draw(true); }, 'sm'))), out);
    function draw(u) {
      const ch = [...inp.value].pop(), cp = ch.codePointAt(0), bs = enc(cp), n = bs.length;
      const fix = n === 1 ? 1 : n + 1, room = n === 1 ? 7 : (7 - n) + 6 * (n - 1), b = cp.toString(2).padStart(room, '0');
      const cut = []; let p = 0; for (let i = 0; i < n; i++) { const k = i ? 6 : n === 1 ? 7 : 7 - n; cut.push(b.slice(p, p + k)); p += k; }
      out.replaceChildren(
        h('p', { class: 'read' }, h('span', { style: 'font-size:44px;color:var(--ink);line-height:1.2' }, ch), h('span', {}, t('cp'), h('b', {}, 'U+' + hex(cp, 4)))),
        h('p', { class: 'lbl' }, t('bin')), h('div', { class: 'cellg' }, ...cut.map((c, i) => h('span', { class: 'cell ' + (i % 2 ? 'b' : 'a'), style: 'font-size:16px' }, c))),
        h('p', { class: 'lbl', style: 'margin-top:12px' }, t('put')), h('div', { class: 'cellg', style: 'gap:14px' }, ...bs.map((x, i) => { const s = bin(x, 8), f = i ? 2 : fix; return h('span', { style: 'white-space:nowrap' }, h('span', { class: 'cell k', style: 'font-size:16px' }, s.slice(0, f)), h('span', { class: 'cell ' + (i % 2 ? 'b' : 'a'), style: 'font-size:16px' }, s.slice(f))); })),
        h('p', { class: 'read' }, h('span', {}, t('hex'), h('b', {}, bs.map(x => hex(x)).join(' '))), h('span', {}, t('len', { n }))));
      if (!u) return; seen.add(n); if (seen.size === 4) api.done(0); if (!PRE.includes(ch) && ch.trim()) api.done(1);
    }
    draw();
  });

  add('drop', (el, t, api) => {
    const S = '日本のrāmen🍜は美味しい'; let bs = [], del = 0;
    const row = h('div', { class: 'cellg' }), res = h('p', { style: 'font-size:26px;margin:6px 0' }), msg = h('p', { class: 'lbl' });
    el.append(h('p', { class: 'lbl' }, t('text') + '　', h('b', {}, S)), row, h('p', { class: 'lbl', style: 'margin-top:12px' }, t('read')), res, h('div', { class: 'row' }, btn(t('reset'), init), msg));
    function init() { bs = [...S].flatMap(c => enc(c.codePointAt(0))); del = 0; draw(); }
    function draw(cut) {
      row.replaceChildren(...bs.map((b, i) => h('button', { type: 'button', class: 'cell ' + (b >> 6 === 2 ? 'b' : 'k'), style: 'border:0;cursor:pointer;min-height:32px', 'aria-label': hex(b), onclick: () => { const [x] = bs.splice(i, 1); del++; draw(x); } }, hex(b))));
      const [o, bad] = dec(bs); res.textContent = o; msg.textContent = t('lost', { n: del });
      if (cut !== undefined && del === 1 && cut >= 0x80 && bad === 1) api.done(0);
    }
    init();
  });

  const G = [['が', 'が'], ['か\u3099', 'が（合成）'], ['é', 'é'], ['👍🏽', '👍🏽'], ['🇯🇵', '🇯🇵'], ['👨‍👩‍👧', '👨‍👩‍👧']];
  const NM = { 0x200D: 'ZWJ', 0x3099: '◌゙' };
  add('count2', (el, t, api) => {
    const out = h('div'), seen = new Set();
    el.append(h('div', { class: 'row' }, ...G.map(([g, l], i) => btn(l, () => draw(i, true)))), out);
    function draw(i, u) {
      const g = G[i][0], cps = [...g], by = cps.reduce((a, c) => a + enc(c.codePointAt(0)).length, 0);
      const r = (k, v) => h('tr', {}, h('th', {}, t(k)), h('td', { class: 'mono' }, v));
      out.replaceChildren(h('p', { style: 'font-size:56px;margin:0;line-height:1.4' }, g), h('p', { class: 'lbl' }, t('parts')), h('div', { class: 'cellg' }, ...cps.map(c => { const p = c.codePointAt(0); return h('span', { class: 'cell ' + (NM[p] ? 'a' : ''), style: 'font-size:16px' }, `${NM[p] || c} U+${hex(p, 4)}`); })), h('div', { class: 'scroll' }, h('table', { class: 't' }, r('look', 1), r('cp', cps.length), r('u16', g.length), r('by', by))));
      if (!u) return; seen.add(i); if (by >= 15) api.done(0); if (seen.has(0) && seen.has(1)) api.done(1);
    }
    draw(0);
  });
})();
