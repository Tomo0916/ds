(() => {
  const { add, h, say, slider, btn } = window.CS;
  add('match', (el, t, api) => {
    const bad = [0, 0, 1, 1, 1], g = [0, 0, 0, 0, 0]; const m = say(), why = h('ul', { style: 'margin:8px 0;font-size:15px;line-height:1.7' });
    const L = bad.map((_, i) => h('button', { type: 'button', class: 'btn', style: 'text-align:left;justify-content:flex-start', onclick: () => { g[i] ^= 1; draw(); } }));
    const R = [0, 1, 2, 3].map(i => h('div', { style: 'border:1px solid var(--rule);border-radius:8px;padding:9px 12px;font-size:15px;line-height:1.6' }, t('a' + i))), col = (x, k) => h('div', { style: 'display:grid;gap:6px;align-content:start' }, h('b', {}, t(x)), ...k);
    el.append(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px' }, col('lh', L), col('rh', R)), h('div', { class: 'row', style: 'margin-top:10px' }, btn(t('check'), chk, 'primary')), m.el, why); draw();
    function draw() { L.forEach((b, i) => { b.textContent = (g[i] ? '✓ ' : '') + t('r' + i); b.classList.toggle('on', !!g[i]); b.setAttribute('aria-pressed', String(!!g[i])); }); m.set(''); why.replaceChildren(); }
    function chk() { const ok = g.every((v, i) => v === bad[i]); m.set(t(ok ? 'ok' : 'ng'), ok ? 'ok' : 'ng'); if (ok) { why.replaceChildren(...bad.map((_, i) => { const li = h('li'); li.innerHTML = window.CS.inline(t('w' + i)); return li; })); api.done(0); } }
  });
  add('sample', (el, t, api) => {
    const P = [1, 2, 5, 10, 20], N = [5, 10, 20, 30, 60, 100, 150]; let p = 1, n = 1, ready = 0, sd = 7; const o = h('div', { style: 'display:grid;grid-template-columns:repeat(40,1fr);gap:1px;margin:12px 0' }), m = say(), r = say(), nt = h('p', { class: 'cap' }, t('note')); let S = null;
    const s1 = slider(t('p'), 0, 4, 1, 1, v => P[v] + '%', v => { p = v; S = null; draw(); }), s2 = slider(t('n'), 0, 6, 1, 1, v => String(N[v]), v => { n = v; S = null; draw(); });
    el.append(s1.el, s2.el, m.el, h('div', { class: 'row' }, btn(t('go'), () => { S = draws(); draw(); }, 'primary')), o, nt, r.el); ready = 1; draw();
    function shuf() { const a = Array.from({ length: 400 }, (_, i) => i); for (let i = 399; i > 0; i--) { sd = (sd * 1103515245 + 12345) % 2147483648; const j = Math.floor(sd / 2147483648 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    function draws() { return { bad: new Set(shuf().slice(0, 400 * P[p] / 100)), pick: new Set(shuf().slice(0, N[n])) }; }
    function draw() {
      if (!ready) return; let q = 1; const K = 400 * P[p] / 100; for (let i = 0; i < N[n]; i++) q *= Math.max(0, 400 - K - i) / (400 - i); m.set(t('m', { v: q >= .1 ? Math.round(q * 100) + '%' : q >= .001 ? (q * 100).toFixed(1) + '%' : t('lt') }), q < .05 ? 'ok' : ''); if (q < .05) api.done(0);
      o.replaceChildren(...Array.from({ length: 400 }, (_, i) => h('span', { style: `aspect-ratio:1;border-radius:1px;background:${S && S.pick.has(i) ? (S.bad.has(i) ? 'var(--ng)' : 'var(--blue)') : 'var(--rule)'}` })));
      if (!S) { r.set(''); return; } const k = [...S.pick].filter(i => S.bad.has(i)).length; r.set(t(k ? 'hit' : 'miss', { n: N[n], k }), k ? 'ok' : 'ng'); if (!k) api.done(1);
    }
  });
})();
