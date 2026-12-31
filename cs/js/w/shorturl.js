/* 技術の紹介「短いURL」 */
(() => {
  const { add, h, s, svg, txt, line, arrow, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const A = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', enc = (n, w = 1) => { let o = ''; do { o = A[n % 62] + o; n = Math.floor(n / 62); } while (n); return o.padStart(w, '0'); };

  add('shbase', (el, t, api) => {
    let n = 125; const inp = h('input', { type: 'text', inputmode: 'numeric', value: '125', maxlength: 15, 'aria-label': t('ban'), style: 'width:11em' }), view = h('div'); const set = v => { const q = v.replace(/[０-９]/g, a => String.fromCharCode(a.charCodeAt(0) - 0xfee0)).replace(/[,，\s]/g, ''); if (!/^\d{1,15}$/.test(q)) return; n = +q; draw(1); }; inp.addEventListener('input', () => set(inp.value)); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('ban')), inp), h('div', { class: 'row' }, ...[['k1', 61], ['k2', 62], ['k3', 1000000], ['k4', 1000000000]].map(([k, v]) => btn(t(k), () => { inp.value = v; n = v; draw(1); }))), view);
    function draw(u) {
      const D = []; let q = n; do { D.push([q, Math.floor(q / 62), q % 62]); q = Math.floor(q / 62); } while (q); const tb = h('table', { class: 't' }, h('tr', {}, ...['h1', 'h2', 'h3', 'h4'].map(k => h('th', {}, t(k)))), ...D.map(d => h('tr', {}, h('td', {}, d[0].toLocaleString()), h('td', {}, d[1].toLocaleString()), h('td', {}, d[2] + ''), h('td', {}, h('b', {}, A[d[2]]))))); const c = enc(n);
      view.replaceChildren(tb, h('div', { class: 'read' }, rd(t('fugo'), c), rd(t('moji'), t('mo', { n: c.length })), rd(t('hairu'), t('ko', { n: (62 ** c.length).toLocaleString() }))), msg(t(n === 61 ? 's_61' : n === 62 ? 's_62' : c.length >= 6 ? 's_oku' : 's'))); view.dataset.v = c; if (!u) return; if (n >= 1e9) api.done(0); if (n > 61 && c.length === 2 && /[a-zA-Z]{2}/.test(c)) api.done(1);
    }
    draw();
  });

  add('shgen', (el, t, api) => {
    /* 3文字の符号（238,328通り）を配る */
    const N = 62 ** 3, r = rng(5); let m = 'jun', used, last, hit, tries, k; const view = h('div'), reset = () => { used = new Set(); last = []; hit = tries = 0; k = 1000; }; reset(); const make = () => { let v; if (m === 'jun') v = k++; else if (m === 'maze') v = (k++ * 91193 + 40487) % N; else { v = r() * N | 0; while (used.has(v)) { hit++; v = r() * N | 0; } } tries++; used.add(v); last.push(v); if (last.length > 5) last.shift(); };
    el.append(h('div', { class: 'row' }, pick(['jun', 'kuji', 'maze'].map(q => [q, t(q)]), m, v => { m = v; reset(); draw(1); }).el), h('div', { class: 'row' }, btn(t('b1'), () => { make(); draw(1); }), btn(t('b1000'), () => { for (let i = 0; i < 1000; i++) make(); draw(1); })), view);
    function draw(u) {
      const g = svg(480, 74, { 'data-fit': 1, 'aria-label': t('aria') }); for (let i = 0; i < 5; i++) { const v = last[i], x = 6 + i * 94; g.append(s('rect', { x, y: 8, width: 88, height: 50, rx: 9, class: v === undefined ? 'bx' : i === last.length - 1 ? 'bxa' : 'bxb' }), txt(x + 44, 40, v === undefined ? '' : enc(v, 3), 'm mono b xl')); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('kubatta'), t('ko', { n: used.size.toLocaleString() })), rd(t('butu'), t('kai', { n: hit.toLocaleString() }), hit ? 'bad' : 'ok')), msg(t(!used.size ? 's0' : m === 'jun' ? 's_jun' : m === 'maze' ? 's_maze' : hit ? 's_atari' : 's_kuji'))); view.dataset.v = [used.size, hit].join(); if (!u) return; if (m === 'kuji' && hit) api.done(0); if (m === 'maze' && used.size >= 1000) api.done(1);
    }
    draw();
  });

  add('shgo', (el, t, api) => {
    let code = 302, dest = 'A', sv = 0, tot = 0, cache = [null, null, null], ev = null; const view = h('div'), did = {}; const reset = () => { dest = 'A'; sv = tot = 0; cache = [null, null, null]; ev = null; }; const push = i => { tot++; const c = cache[i]; if (c) ev = [i, 0, c]; else { sv++; ev = [i, 1, dest]; if (code === 301) cache[i] = dest; } if (code === 301 && c && c !== dest) did.furui = 1; if (code === 302 && dest === 'B') did.atara = 1; draw(1); };
    el.append(h('div', { class: 'row' }, pick([[302, t('c302')], [301, t('c301')]], code, v => { code = +v; reset(); draw(1); }).el), h('div', { class: 'row' }, ...[0, 1, 2].map(i => btn(t('osu', { n: 'ABC'[i] }), () => push(i))), btn(t('kaeru'), () => { dest = dest === 'A' ? 'B' : 'A'; ev = null; draw(1); })), view);
    function draw(u) {
      const g = svg(480, 214, { 'data-fit': 1, 'aria-label': t('aria') }); [0, 1, 2].forEach(i => { const y = 12 + i * 66, on = ev && ev[0] === i; g.append(s('rect', { x: 6, y, width: 128, height: 52, rx: 9, class: on ? 'bxa' : 'bx' }), txt(70, y + 22, t('hito', { n: 'ABC'[i] }), 'm b'), txt(70, y + 42, cache[i] ? t('oboe', { a: cache[i] }) : t('oboenai'), 'm s')); }); g.append(s('rect', { x: 196, y: 78, width: 118, height: 52, rx: 9, class: ev && ev[1] ? 'bxa' : 'bx' }), txt(255, 99, t('tanshuku'), 'm b'), txt(255, 119, '→ ' + t('p' + dest), 'm s')); ['A', 'B'].forEach((p, i) => g.append(s('rect', { x: 372, y: 34 + i * 88, width: 102, height: 52, rx: 9, class: ev && ev[2] === p ? 'bxg' : 'bx' }), txt(423, 65 + i * 88, t('p' + p), 'm b')));
      if (ev) { const y = 38 + ev[0] * 66, y2 = 60 + (ev[2] === 'B') * 88; if (ev[1]) g.append(arrow(136, y, 194, 104, 'lna'), arrow(316, 104, 370, y2, 'lna')); else g.append(s('path', { d: `M136 ${y}C240 ${ev[2] === 'B' ? 200 : 4} 300 ${y2} 362 ${y2}`, class: 'lnb dash' }), arrow(356, y2, 370, y2, 'lnb')); }
      const old = ev && !ev[1] && ev[2] !== dest; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('oshita'), t('kai', { n: tot })), rd(t('kita'), t('kai', { n: sv }), sv < tot ? 'bad' : '')), msg(t(!ev ? (tot ? 's_kaeta' : 's0') : old ? 's_furui' : !ev[1] ? 's_choku' : code === 301 ? 's_301' : 's_302'))); view.dataset.v = [tot, sv, dest].join(); if (!u) return; if (did.furui) api.done(0); if (did.atara) api.done(1);
    }
    draw();
  });
})();
