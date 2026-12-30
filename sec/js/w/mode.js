(() => {
  const { add, h, say, btn, pick, hex, utf8 } = window.CS;
  const E = b => window.CS.AES.enc(b, [...utf8('sixteen byte key')]);
  add('modeimg', (el, t, api) => {
    const N = 24, on = (x, y) => { const d = Math.hypot(x - 11.5, y - 11.5); return (d < 11 && d > 9) || (Math.hypot(x - 8, y - 9) < 1.8) || (Math.hypot(x - 15, y - 9) < 1.8) || (d < 6.6 && d > 4.8 && y > 13); };
    const P = Array.from({ length: N * N }, (_, i) => on(i % N, Math.floor(i / N)) ? 1 : 0), blk = v => Array(16).fill(v ? 0x20 : 0xff); const memo = {};
    const run = m => { if (memo[m]) return memo[m]; let prev = [...utf8('IV: random bytes')]; return memo[m] = P.map((v, i) => { let c; if (m === 'ecb') c = E(blk(v)); else if (m === 'cbc') { c = E(blk(v).map((b, j) => b ^ prev[j])); prev = c; } else { const n = Array(16).fill(7); n[15] = i & 255; n[14] = i >> 8; c = E(n).map((b, j) => b ^ blk(v)[j]); } return c[0]; }); };
    const draw = a => { const c = h('canvas', { width: N, height: N, style: 'width:100%;max-width:240px;image-rendering:pixelated;border-radius:8px' }); const g = c.getContext && c.getContext('2d'); if (g) { const d = g.createImageData(N, N); a.forEach((v, i) => d.data.set([v, Math.round(v * .85 + 20), Math.round(255 - v * .5), 255], i * 4)); g.putImageData(d, 0, 0); } return c; };
    const row = h('div', { class: 'two' }), m = say(), seen = new Set(); const pk = pick(['ecb', 'cbc', 'ctr'].map(x => [x, t(x)]), 'ecb', show); el.append(pk.el, row, m.el); show('ecb', 1);
    function show(v, first) { row.replaceChildren(h('div', {}, h('p', { class: 'lbl' }, t('plain')), draw(P.map(x => x ? 40 : 235))), h('div', {}, h('p', { class: 'lbl' }, t('enc')), draw(run(v)))); m.set(t(v + 'm'), v === 'ecb' ? 'ng' : 'ok'); if (!first) seen.add(v); if (v === 'ecb') api.done(0); if (seen.has('cbc') && seen.has('ctr')) api.done(1); }
  });
  add('flip', (el, t, api) => {
    const P = [...utf8('PAY 0100 YEN')], ks = E([...utf8('nonce 0001 ctr 0')]), C0 = P.map((b, i) => b ^ ks[i]); let c = [...C0], tag = false; const cr = h('div', { class: 'cellg' }), pr = h('div', { class: 'pre big' }), m = say();
    const ck = h('input', { type: 'checkbox', onchange: () => { tag = ck.checked; draw(); } });
    el.append(h('p', { class: 'lbl' }, t('c')), cr, h('p', { class: 'lbl' }, t('p')), pr, h('label', { style: 'display:flex;gap:10px;align-items:center;margin:10px 0' }, ck, t('tag')), m.el, h('div', { class: 'row' }, btn(t('reset'), () => { c = [...C0]; draw(); }))); draw();
    function draw() {
      cr.replaceChildren(...c.map((b, i) => h('button', { type: 'button', class: 'cell ' + (b !== C0[i] ? 'r' : ''), style: 'border:0;cursor:pointer;min-height:40px;min-width:38px', onclick: () => { const st = [1, 2, 4, 8, 0], d = b ^ C0[i], k = st[(st.indexOf(d) + 1) % 5]; c[i] = C0[i] ^ (d === 0 ? 1 : k); draw(); } }, b.toString(16).padStart(2, '0'))));
      const p = c.map((b, i) => String.fromCharCode(b ^ ks[i])).join('').replace(/[^ -~]/g, '?'), ch = c.some((b, i) => b !== C0[i]), n = +p.slice(4, 8);
      if (tag && ch) { pr.textContent = '×'; m.set(t('ng'), 'ok'); api.done(1); } else { pr.textContent = p; if (!ch) m.set(tag ? t('ok') : t('none')); else m.set(t('hacked'), 'ng'); if (!tag && n > 100) api.done(0); }
    }
  });
})();
