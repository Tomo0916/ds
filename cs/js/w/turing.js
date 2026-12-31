/* 講座「コンピュータとは、何だろう：チューリング機械」 */
(() => {
  const { add, h, s, svg, txt, line, path, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3em' }, m);
  /* 規則：状態＋読んだ文字 → 書く文字、動く向き、次の状態（H 止まる、Y はい、N いいえ） */
  const MC = { hitotasu: { IN: ['1011', '111', '1000'], R: 'A00RA A11RA A__LB B10LB B01RH B_1RH' }, tasizan: { IN: ['111+11', '1+1111', '11+1'], R: 'A11RA A+1RB B11RB B__LC C1_LH' }, kagami: { IN: ['1001', '10101', '1101'], R: 'A0_RB A1_RC A__RY B00RB B11RB B__LD C00RC C11RC C__LE D0_LF D11RN D__RY E1_LF E00RN E__RY F00LF F11LF F__RA' } };
  const parse = r => { const T = {}; r.split(' ').forEach(x => { (T[x[0]] = T[x[0]] || {})[x[1]] = [x[2], x[3], x[4]]; }); return T; }, END = 'HYN';
  const mk = x => ({ tape: Object.fromEntries([...x].map((c, i) => [i, c])), p: 0, q: 'A', n: 0 }), rd1 = m => m.tape[m.p] || '_', step = (m, T) => { const [w, d, q] = T[m.q][rd1(m)]; m.tape[m.p] = w; m.p += d === 'R' ? 1 : -1; m.q = q; m.n++; }, out = m => { const k = Object.keys(m.tape).map(Number).sort((a, b) => a - b); return k.map(i => m.tape[i]).join('').replace(/^_+|_+$/g, ''); };
  function tape(m, t, w0) { const g = svg(480, 92, { 'data-fit': 1, 'aria-label': t('aria') }), N = 13, c = w0; for (let i = 0; i < N; i++) { const k = i - 3 + c, on = k === m.p, v = m.tape[k] || '_'; g.append(s('rect', { x: 6 + i * 36, y: 8, width: 36, height: 38, class: on ? 'bxa' : 'bx' })); if (v !== '_') g.append(txt(24 + i * 36, 34, v, 'm xl')); if (on) g.append(path(`M${24 + i * 36} 50l-8 11h16z`, 'fa'), s('rect', { x: 4 + i * 36, y: 62, width: 40, height: 26, rx: 5, class: 'bxb' }), txt(24 + i * 36, 80, END.includes(m.q) ? '■' : m.q, 'm b')); } return g; }

  add('tmrun', (el, t, api) => {
    let k = 'hitotasu', x = 0, m, w0 = 0; const view = h('div'), seen = {}, top = h('div'); el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('kikai')), pick(Object.keys(MC).map(q => [q, t(q)]), k, v => { k = v; x = 0; inp(); reset(); }).el), top, view);
    const inp = () => top.replaceChildren(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('nyu')), pick(MC[k].IN.map((q, i) => [i, q]), x, v => { x = +v; reset(); }).el)); function reset() { m = mk(MC[k].IN[x]); w0 = 0; draw(); }
    function go(all) { const T = parse(MC[k].R); do { step(m, T); } while (all && !END.includes(m.q) && m.n < 500); if (END.includes(m.q)) { seen[k] = 1; if (seen.hitotasu) api.done(0); if (Object.keys(seen).length === 3) api.done(1); } if (m.p - w0 > 8) w0 = m.p - 8; if (m.p - w0 < -2) w0 = m.p + 2; draw(); }
    function draw() {
      const T = parse(MC[k].R), end = END.includes(m.q), S = k === 'tasizan' ? ['1', '+', '_'] : ['0', '1', '_'], cur = rd1(m); view.replaceChildren(tape(m, t, w0), h('div', { class: 'row' }, ...(end ? [] : [btn(t('ippo'), () => go(0), 'pri'), btn(t('saigo'), () => go(1))]), btn(t('hajime'), reset)), h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, t('jotai')), ...S.map(c => h('th', {}, t('yomu', { c: c === '_' ? t('kuu') : c }))))), h('tbody', {}, ...Object.keys(T).map(q => h('tr', {}, h('td', {}, h('b', {}, q)), ...S.map(c => { const r = T[q][c], on = !end && q === m.q && c === cur; return h('td', { style: on ? 'background:var(--bluesoft);box-shadow:inset 0 0 0 2px var(--acc)' : '' }, r ? (r[0] === '_' ? t('kuu') : r[0]) + ' ' + t(r[1] === 'R' ? 'migi' : 'hidari') + ' ' + (END.includes(r[2]) ? t('e_' + r[2]) : r[2]) : ''); }))))), h('div', { class: 'read' }, rd(t('ho'), t('po', { n: m.n })), rd(t('kekka'), end ? m.q === 'H' ? out(m) : t('e_' + m.q) : t('mada'), end ? 'ok' : '')), msg(t(end ? 'x_' + k : 's_' + k))); view.dataset.v = [k, x, m.q, m.p, m.n, out(m)].join();
    }
    inp(); reset();
  });

  add('tmedit', (el, t, api) => {
    const R = { 0: ['0', 'R', 'A'], 1: ['1', 'R', 'A'], _: ['_', 'R', 'A'] }; let u = 0; const box = h('div'), view = h('div'); ['0', '1', '_'].forEach(c => box.append(h('div', { class: 'row', style: 'align-items:center' }, h('span', { class: 'lbl', style: 'min-width:4.5em' }, t('yomu', { c: c === '_' ? t('kuu') : c })), pick([['0', '0'], ['1', '1'], ['_', t('kuu')]], R[c][0], v => { R[c][0] = v; u = 1; draw(); }).el, pick([['L', t('hidari')], ['R', t('migi')]], R[c][1], v => { R[c][1] = v; u = 1; draw(); }).el, pick([['A', t('tudu')], ['H', t('e_H')]], R[c][2], v => { R[c][2] = v; u = 1; draw(); }).el))); el.append(box, view);
    function draw() {
      const T = { A: R }, QS = ['0110', '1', '10101'], rs = QS.map(x => { const m = mk(x); while (m.q === 'A' && m.n < 60) step(m, T); return [x, m.q === 'A' ? null : out(m), m.n]; }), goal = x => [...x].map(c => c === '0' ? '1' : '0').join(''), ok = rs.map(([x, o]) => o === goal(x)), nh = rs.some(r => r[1] == null); view.replaceChildren(h('table', { class: 't' }, h('thead', {}, h('tr', {}, ...['nyu', 'hosii', 'deta', 'ho'].map(k => h('th', {}, t(k))))), h('tbody', {}, ...rs.map(([x, o, n], i) => h('tr', { style: ok[i] ? 'background:var(--okbg)' : '' }, h('td', { class: 'mono' }, x), h('td', { class: 'mono' }, goal(x)), h('td', { class: 'mono' }, o == null ? '—' : o || t('kuu')), h('td', {}, o == null ? t('tomaranai') : t('po', { n })))))), msg(t(ok.every(Boolean) ? 's_ok' : nh ? 's_mugen' : 's_ng'))); view.dataset.v = rs.map(r => r.join(':')).join(); if (!u) return; if (ok.every(Boolean)) api.done(0); if (nh) api.done(1);
    }
    draw();
  });

  add('tmuniv', (el, t, api) => {
    const PG = { hitotasu: MC.hitotasu.R, hanten: 'A01RA A10RA A__LH' }; let k = 'hitotasu', m, i, rd0, fnd; const view = h('div'), seen = {}; el.append(h('div', { class: 'row' }, h('span', { class: 'lbl' }, t('pro')), pick(Object.keys(PG).map(q => [q, t(q)]), k, v => { k = v; reset(); }).el), view);
    function reset() { m = mk('1011'); i = 0; rd0 = 0; fnd = -1; draw(); }
    function one() { const L = PG[k].split(' '); if (fnd >= 0) { step(m, parse(PG[k])); rd0 += 3; fnd = -1; i = 0; return; } const r = L[i]; rd0 += 2; if (r[0] === m.q && r[1] === rd1(m)) fnd = i; else i++; }
    function go(all) { do { one(); } while (all && !END.includes(m.q)); if (END.includes(m.q)) { seen[k] = 1; api.done(0); if (seen.hitotasu && seen.hanten) api.done(1); } draw(); }
    function draw() {
      const L = PG[k].split(' '), end = END.includes(m.q); view.replaceChildren(h('p', { class: 'lbl' }, t('tape1')), h('div', { class: 'mono', style: 'display:flex;flex-wrap:wrap;gap:4px;margin:.2em 0 .6em' }, ...L.map((r, j) => h('span', { style: 'padding:3px 6px;border-radius:5px;background:' + (end ? 'var(--soft)' : j === fnd ? 'var(--okbg)' : j === i ? 'var(--bluesoft)' : 'var(--soft)') + (j === i && !end ? ';box-shadow:inset 0 0 0 2px var(--acc)' : '') }, r))), h('p', { class: 'lbl' }, t('tape2')), tape(m, t, 0), h('div', { class: 'row' }, ...(end ? [] : [btn(t('ippo'), () => go(0), 'pri'), btn(t('saigo'), () => go(1))]), btn(t('hajime'), reset)), h('div', { class: 'read' }, rd(t('moto'), t('po', { n: m.n })), rd(t('bannou'), t('ji', { n: rd0 })), rd(t('kekka'), end ? out(m) : t('mada'), end ? 'ok' : '')), msg(t(end ? 's_end' : fnd >= 0 ? 's_atta' : rd0 ? 's_sagasu' : 's_0'))); view.dataset.v = [k, m.q, m.n, rd0, out(m)].join();
    }
    reset();
  });
})();
