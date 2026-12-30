/* 技術の紹介「バーコードとレジ」 */
(() => {
  const { add, h, s, svg, txt, line, path, slider, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.6em' }, m), chk = (l, f) => { const c = h('input', { type: 'checkbox', onchange: () => f(c.checked) }); return h('label', { style: 'display:flex;gap:10px;align-items:flex-start;margin:.7em 0;cursor:pointer' }, c, h('span', {}, l)); };
  const L = '0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011'.split(' '), RC = L.map(x => [...x].map(c => 1 - c).join('')), G = RC.map(x => [...x].reverse().join('')), PA = 'AAAAAA AABABB AABBAB AABBBA ABAABB ABBAAB ABBBAA ABABAB ABABBA ABBABA'.split(' '), sumw = d => [...d].reduce((a, c, i) => a + c * (i % 2 ? 3 : 1), 0), cd = d => (10 - sumw(d.slice(0, 12)) % 10) % 10, enc = c => '101' + [...c.slice(1, 7)].map((x, i) => (PA[c[0]][i] === 'A' ? L : G)[x]).join('') + '01010' + [...c.slice(7)].map(x => RC[x]).join('') + '101', runs = b => { const o = []; for (const c of b) { if (o.length && o[o.length - 1][0] === c) o[o.length - 1][1]++; else o.push([c, 1]); } return o; };
  const bars = (S, b, x0, y, w, hh, hl) => { let x = 0; if (hl) S.append(s('rect', { x: x0 + hl[0] * w, y: y - 6, width: hl[1] * w, height: hh + 14, style: 'fill:#ff5a1f;opacity:.35' })); let p = 0; for (const [c, n] of runs(b)) { if (c === '1') { const long = p < 3 || p > 91 || (p >= 45 && p < 50); S.append(s('rect', { x: x0 + p * w, y, width: n * w, height: hh + (long ? 12 : 0), style: 'fill:#111214' })); } p += n; } };

  add('ean', (el, t, api) => {
    let d = '490123456789', i = 2; const view = h('div'), inp = h('input', { class: 'in', type: 'text', inputmode: 'numeric', maxlength: 12, value: d, 'aria-label': t('in'), oninput: () => { d = inp.value.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).trim(); draw(); } }), seen = new Set(), first = new Set();
    el.append(h('p', { class: 'lbl' }, t('in')), inp, slider(t('i'), 1, 13, 1, i, v => t('at', { n: v }), v => { i = v; draw(); }).el, view);
    function draw() {
      if (!/^\d{12}$/.test(d)) { view.replaceChildren(msg(t('bad'))); return; } const c = d + cd(d), b = enc(c), S = svg(480, 176, { 'aria-label': t('aria') }), w = 4.1, x0 = 52; S.append(s('rect', { x: 6, y: 2, width: 468, height: 172, rx: 6, style: 'fill:#fff' })); const pos = k => k < 8 ? 3 + (k - 2) * 7 : 50 + (k - 8) * 7; bars(S, b, x0, 16, w, 116, i > 1 ? [pos(i), 7] : [3, 42]); [...c].forEach((x, k) => S.append(txt(k ? x0 + (pos(k + 1) + 3.5) * w : 32, 158, x, 'm b mono l', { style: `fill:${k + 1 === i ? '#c93400' : '#111214'}` })));
      const kind = i > 1 && i < 8 ? PA[c[0]][i - 2] : '', bit = i > 1 ? b.slice(pos(i), pos(i) + 7) : ''; if (i > 1) seen.add((i < 8 ? 'l' : 'r') + c[i - 1]); if ([...'0123456789'].some(x => seen.has('l' + x) && seen.has('r' + x)) || (seen.size > 5 && i > 7)) api.done(0); first.add(c[0]); if (first.size > 1) api.done(1);
      view.replaceChildren(S, h('div', { class: 'read' }, rd(t('d'), c[i - 1]), rd(t('wd'), i > 1 ? runs(bit).map(r => r[1]).join(' - ') : '—')), msg(t(i === 1 ? 's1' : i === 13 ? 's4' : i < 8 ? 's2' : 's3', { k: kind })));
    }
    draw();
  });

  add('barscan', (el, t, api) => {
    let v = 30, n = 0, b = 10, rv = false; const code = '4901234567894', B = '0'.repeat(9) + enc(code) + '0'.repeat(9), view = h('div'), R0 = rng(4), NZ = Array.from({ length: 1400 }, () => R0() + R0() + R0() - 1.5);
    el.append(slider(t('v'), 0, 100, 10, v, x => String(x), x => { v = x; draw(); }).el, slider(t('n'), 0, 100, 10, n, x => String(x), x => { n = x; draw(); }).el, slider(t('b'), 0, 100, 10, b, x => String(x), x => { b = x; draw(); }).el, chk(t('rv'), x => { rv = x; draw(); }), view);
    function scan() {
      const src = rv ? [...B].reverse().join('') : B, N = 1356, sp = []; let acc = 0; for (let i = 0; i < N; i++) { acc += 1 + v / 100 * .55 * Math.sin(i / N * 9 + .6); sp.push(acc); } const val = x => src[Math.floor(x)] === '1' ? 0 : 1, sg = b / 100 * 1.15, out = sp.map((x, i) => { const u = x / acc * src.length; let a = 0, w = 0; for (let k = -6; k <= 6; k++) { const g = Math.exp(-k * k / 8); a += g * val(u + k / 3 * sg); w += g; } return Math.max(0, Math.min(1.15, a / w + NZ[i] * n / 100 * .5)); }); return out;
    }
    function decode(sig) {
      const rs = []; let c = null, k = 0; sig.forEach(x => { k = k ? (x > .6 ? 0 : 1) : x < .4 ? 1 : 0; if (c && c[0] === k) c[1]++; else rs.push(c = [k, 1]); }); if (rs[0][0] === 0) rs.shift(); if (rs.length && rs[rs.length - 1][0] === 0) rs.pop(); if (rs.length !== 59) return { bad: 2 }; const W = rs.map(r => r[1]), dig = (o, bk) => { const q = W.slice(o, o + 4), u = q.reduce((a, x) => a + x) / 7, m = q.map(x => Math.round(x / u)); if (m.reduce((a, x) => a + x) !== 7) return null; let z = ''; m.forEach((x, i) => { z += String((i + bk) % 2).repeat(x); }); return z; };
      const l = [], r = []; for (let i = 0; i < 6; i++) { l.push(dig(3 + i * 4, 0)); r.push(dig(32 + i * 4, 1)); } if ([...l, ...r].includes(null)) return { bad: 2 }; let A = l, C = r, rev = false; if (l.some(x => RC.map(q => [...q].reverse().join('')).includes(x)) && r.every(x => !RC.includes(x))) rev = true; if (!r.every(x => RC.includes(x))) { rev = true; A = [...r].reverse().map(x => [...x].reverse().join('')); C = [...l].reverse().map(x => [...x].reverse().join('')); } const pa = A.map(x => L.includes(x) ? 'A' : G.includes(x) ? 'B' : '?').join(''), f = PA.indexOf(pa), a = A.map(x => Math.max(L.indexOf(x), G.indexOf(x))), z = C.map(x => RC.indexOf(x)); if (f < 0 || a.includes(-1) || z.includes(-1)) return { bad: 2 }; const o = f + a.join('') + z.join(''); return cd(o) === +o[12] ? { o } : { bad: 3 };
    }
    function draw() {
      const g = scan(), r = decode(g), S = svg(480, 214, { 'aria-label': t('aria') }); S.append(s('rect', { x: 4, y: 2, width: 472, height: 66, rx: 4, style: 'fill:#fff' })); const src = rv ? [...enc(code)].reverse().join('') : enc(code); let p = 0; for (const [c, k] of runs(src)) { if (c === '1') S.append(s('rect', { x: 4 + (9 + p) * 472 / 113, y: 8, width: k * 472 / 113, height: 54, style: 'fill:#111214' })); p += k; } S.append(line(4, 34, 476, 34, 'ln')); S.lastChild.style.cssText = 'stroke:#e3001b;stroke-width:3;opacity:.75';
      const pt = path('M' + g.map((y, i) => `${(4 + i / g.length * 472).toFixed(1)},${(188 - y * 92).toFixed(1)}`).join('L'), 'ln lna'); pt.style.strokeWidth = 1.6; S.append(pt, line(4, 142, 476, 142, 'ln dash'), txt(474, 210, t('ax'), 'e s'));
      if (r.o && v === 100) api.done(0); if (r.o && rv) api.done(1); if (r.bad) api.done(2); view.replaceChildren(S, h('div', { class: 'read' }, rd(t('r'), r.o || t('no'), r.o ? 'ok' : 'ng')), msg(t(r.bad ? 's' + r.bad : rv ? 's1' : 's0')));
    }
    draw();
  });

  add('chkerr', (el, t, api) => {
    const O = '4901234567894'; let c = [...O].map(Number); const view = h('div'); el.append(view, h('div', { class: 'row' }, btn(t('rs'), () => { c = [...O].map(Number); draw(); }, 'sm')));
    function draw() {
      const s0 = c.join(''), sm = sumw(s0.slice(0, 12)) + c[12], ok = sm % 10 === 0, df = c.filter((x, i) => x !== +O[i]).length, w = h('div', { style: 'display:flex;flex-wrap:wrap;gap:10px 3px;align-items:center;margin:.4em 0', role: 'group', 'aria-label': t('aria') }); c.forEach((x, i) => { w.append(h('button', { type: 'button', class: 'btn', style: `min-width:38px;padding:8px 6px;font-family:monospace;font-size:1.15rem;${x !== +O[i] ? 'border-color:var(--ng);background:var(--ngbg)' : ''}`, onclick: () => { c[i] = (c[i] + 1) % 10; draw(); } }, String(x))); if (i < 12) w.append(h('button', { type: 'button', class: 'btn sm', style: 'min-width:26px;padding:4px 3px', 'aria-label': `${i + 1} ⇄ ${i + 2}`, onclick: () => { [c[i], c[i + 1]] = [c[i + 1], c[i]]; draw(); } }, '⇄')); });
      if (df === 1 && !ok) api.done(0); if (df === 2 && ok) { const k = c.findIndex((x, i) => x !== +O[i]); if (c[k] === +O[k + 1] && c[k + 1] === +O[k]) api.done(1); } view.replaceChildren(w, h('div', { class: 'read' }, rd(t('u'), String(sm), ok ? 'ok' : 'ng')), h('p', {}, h('b', { class: ok ? 'ok' : 'ng' }, t(ok ? 'ok' : 'ng'))), msg(t(!df ? 's0' : ok ? 's2' : 's1')));
    }
    draw();
  });

  add('pos', (el, t, api) => {
    const P = [['4900000000016', 'a', 180, 8], ['4900000000023', 'b', 120, 8], ['4900000000030', 'c', 90, 8]].map(p => [...p]); let rc = [], sale = false, auto = false, od = 0, m = t('s0'), old = false; const view = h('div'), bs = P.map((p, i) => btn(t(p[1]), () => { if (!p[3]) { m = t('no'); return draw(); } if (rc.length >= 14) rc.shift(); p[3]--; rc.push([p[1], p[2]]); m = t('s1', { c: p[0], n: p[2] }); if (i === 1 && !sale) old = true; if (i === 1 && sale && old) api.done(0); if (auto && p[3] <= 3) { p[3] += 10; od++; m = t('s3'); api.done(1); } draw(); }));
    el.append(h('div', { class: 'row' }, ...bs), chk(t('sale'), v => { sale = v; P[1][2] = v ? 80 : 120; m = t('s2'); draw(); }), chk(t('rf'), v => { auto = v; draw(); }), view);
    function draw() {
      const tb = h('table', { class: 't' }, h('thead', {}, h('tr', {}, ...['code', 'name', 'pr', 'st'].map(k => h('th', {}, t(k))))), h('tbody', {}, ...P.map(p => h('tr', {}, h('td', { style: 'font-family:monospace' }, p[0]), h('td', {}, t(p[1])), h('td', {}, t('y', { n: p[2] })), h('td', { class: p[3] <= 3 ? 'ng' : '' }, t('k', { n: p[3] }))))));
      view.replaceChildren(msg(m), h('div', { class: 'scroll' }, tb), h('div', { style: 'border:1.5px dashed var(--rule);border-radius:8px;padding:10px 14px;margin:.8em 0;font-family:monospace;min-height:6em' }, h('b', {}, t('rc')), ...rc.map(r => h('div', { style: 'display:flex;justify-content:space-between' }, h('span', {}, t(r[0])), h('span', {}, t('y', { n: r[1] })))), h('div', { style: 'display:flex;justify-content:space-between;border-top:1px solid var(--rule);margin-top:6px;font-weight:700' }, h('span', {}, t('tot')), h('span', {}, t('y', { n: rc.reduce((a, r) => a + r[1], 0) })))), h('p', { class: 'lbl' }, t('od') + '：' + t('k', { n: od }).replace(/個$/, '回')));
    }
    draw();
  });
})();
