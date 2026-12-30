(() => {
  const { add, h, s, svg, txt, line, path, say, btn, rng } = window.CS;
  add('timing', (el, t, api) => {
    const PIN = '7391'; let got, n, cst = false, last; const st = h('div'), m = say(); const ck = h('input', { type: 'checkbox', onchange: () => { cst = ck.checked; init(); } });
    el.append(h('label', { style: 'display:flex;gap:10px;align-items:center;margin:0 0 10px' }, ck, t('const')), st, m.el, h('div', { class: 'row' }, btn(t('again'), () => init()))); init();
    function init() { got = ''; n = 0; draw(); }
    function draw() {
      const i = got.length; if (i >= 4) { const ok = got === PIN; st.replaceChildren(h('div', { class: 'pre big' }, got)); m.set(ok ? t('ok', { n }) : t('constm'), ok ? 'ok' : ''); if (ok && !cst) api.done(0); return; }
      const r = rng(17 + i), T = Array.from({ length: 10 }, (_, d) => 20 + (cst ? 40 : i * 10 + (got === PIN.slice(0, i) && String(d) === PIN[i] ? 12 : 0)) + Math.round(r() * 3)); n += 10;
      st.replaceChildren(h('p', { class: 'lbl' }, t('pick', { i: i + 1 }) + '　' + got + '＿'.repeat(4 - i)), h('div', { style: 'display:grid;gap:4px' }, ...T.map((v, d) => h('button', { type: 'button', class: 'mono', style: 'display:grid;grid-template-columns:28px minmax(0,1fr) 60px;gap:10px;align-items:center;border:0;background:none;color:inherit;font:inherit;cursor:pointer;min-height:30px;text-align:left', 'aria-label': `${d}: ${v}`, onclick: () => { got += d; draw(); } }, h('b', {}, d), h('span', { style: `height:16px;border-radius:4px;background:var(--acc);width:${v / 75 * 100}%` }), h('small', {}, v + ' µs')))));
      if (cst) { m.set(t('constm'), 'ok'); api.done(1); } else m.set(got === PIN.slice(0, i) ? '' : t('lost'), 'ng');
    }
  });
  add('power', (el, t, api) => {
    const K = '10110010'; let a = '', bl = false; const wv = h('div'), kv = h('div', { class: 'pre big' }), m = say(); const ck = h('input', { type: 'checkbox', onchange: () => { bl = ck.checked; draw(); } });
    el.append(wv, h('label', { style: 'display:flex;gap:10px;align-items:center;margin:10px 0' }, ck, t('blind')), h('p', { class: 'lbl' }, t('key')), kv, h('div', { class: 'row' }, btn('0', () => put('0')), btn('1', () => put('1')), btn(t('clear'), () => { a = ''; m.set(''); draw(); })), m.el); draw();
    function put(x) { if (a.length >= 8) return; a += x; if (a.length === 8) { let i = 0; while (i < 8 && a[i] === K[i]) i++; if (i === 8) { m.set(t('ok'), 'ok'); if (!bl) api.done(0); } else m.set(t('ng', { n: i + 1 }), 'ng'); } draw(); }
    function draw() {
      const W = 680, H = 130, seq = [...K].flatMap(b => b === '1' || bl ? ['s', 'm'] : ['s']), w = W / (seq.length + 1), r = rng(3); let d = `M4,${H - 14}`; let x = 6;
      seq.forEach(q => { const top = q === 's' ? 74 : 24, bw = w * .58; d += ` L${x.toFixed(1)},${H - 14}`; for (let i = 0; i <= 8; i++) d += ` L${(x + bw * i / 8).toFixed(1)},${(i === 0 || i === 8 ? H - 14 : top + r() * 9).toFixed(1)}`; x += w; }); d += ` L${W - 4},${H - 14}`;
      wv.replaceChildren(svg(W, H, { 'aria-label': 'power trace' }, line(4, H - 14, W - 4, H - 14, 'lns'), path(d, 'lna'))); kv.textContent = (a + '········').slice(0, 8); if (bl) { m.set(t('blindm'), 'ok'); api.done(1); }
    }
  });
})();
