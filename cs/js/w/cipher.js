/* 講座「混ぜて、もどす」：本物の AES-128 を動かす */
(() => {
  const { add, h, s, svg, txt, line, path, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const xt = a => (a << 1 ^ (a & 128 ? 0x11b : 0)) & 255, mul = (a, b) => { let r = 0; while (b) { if (b & 1) r ^= a; a = xt(a); b >>= 1; } return r; };
  const SB = (() => { const S = new Uint8Array(256); for (let i = 0; i < 256; i++) { let v = 0; if (i) for (let j = 1; j < 256; j++) if (mul(i, j) === 1) { v = j; break; } let r = 0x63; for (let k = 0; k < 5; k++) r ^= (v << k | v >> 8 - k) & 255; S[i] = r; } return S; })();
  const expand = key => { const W = Array.from(key); let rc = 1; for (let i = 16; i < 176; i += 4) { let t = W.slice(i - 4, i); if (i % 16 === 0) { t = [SB[t[1]] ^ rc, SB[t[2]], SB[t[3]], SB[t[0]]]; rc = xt(rc); } for (let j = 0; j < 4; j++) W.push(W[i - 16 + j] ^ t[j]); } return W; };
  /* 1段ずつの途中も返す */
  const enc = (blk, W, tr) => { let a = Array.from(blk, (v, i) => v ^ W[i]); if (tr) tr.push(a); for (let r = 1; r <= 10; r++) { a = a.map(v => SB[v]); const b = a.slice(); for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) a[c * 4 + q] = b[(c + q) % 4 * 4 + q]; if (r < 10) for (let c = 0; c < 4; c++) { const z = a.slice(c * 4, c * 4 + 4); for (let q = 0; q < 4; q++) a[c * 4 + q] = xt(z[q]) ^ xt(z[(q + 1) % 4]) ^ z[(q + 1) % 4] ^ z[(q + 2) % 4] ^ z[(q + 3) % 4]; } a = a.map((v, i) => v ^ W[r * 16 + i]); if (tr) tr.push(a); } return a; };
  window.CSaes = { enc, expand, SB }; const KEY = Array.from('himitsu no kagi!', c => c.charCodeAt(0)), WK = expand(KEY), pc = v => { let n = 0; while (v) { n += v & 1; v >>= 1; } return n; };

  add('cfround', (el, t, api) => {
    const M = Array.from('ashita 3ji eki!!', c => c.charCodeAt(0)); let bit = 5, r = 0, u = 0; const view = h('div'); el.append(slider(t('dan'), 0, 10, 1, r, v => t('danme', { n: v }), v => { r = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, btn(t('betsu'), () => { bit = (bit * 7 + 13) % 128; u = 1; draw(); })), view);
    function draw() {
      const M2 = M.slice(); M2[bit >> 3] ^= 1 << (bit & 7); const A = [], B = []; enc(M, WK, A); enc(M2, WK, B); const a = A[r], b = B[r], g = svg(480, 206, { 'data-fit': 1, 'aria-label': t('aria') }); let n = 0, ny = 0; [[a, 20, 'x1'], [b, 260, 'x2']].forEach(([z, x0, nm]) => { g.append(txt(x0 + 100, 18, t(nm), 'm s')); for (let i = 0; i < 16; i++) { const x = x0 + (i >> 2) * 50, y = 28 + (i & 3) * 38, df = a[i] !== b[i]; g.append(s('rect', { x, y, width: 46, height: 34, rx: 4, class: df ? 'fr' : 'fs', opacity: df ? .75 : .22 }), txt(x + 23, y + 23, z[i].toString(16).toUpperCase().padStart(2, '0'), 'm mono')); } }); a.forEach((v, i) => { n += pc(v ^ b[i]); if (v !== b[i]) ny++; }); g.append(txt(240, 200, t('aka'), 'm s'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('chigau'), t('ko', { n })), rd(t('masu'), t('masume', { n: ny }))), msg(t(r === 0 ? 's0' : ny <= 4 ? 's1' : r <= 3 ? 's2' : 's3'))); view.dataset.v = [r, bit, n, ny].join(); if (!u) return; if (ny === 16) api.done(0); if (r === 10) api.done(1);
    }
    draw();
  });

  const PN = 96, PIC = (() => { const P = new Uint8Array(PN * PN); for (let y = 0; y < PN; y++) for (let x = 0; x < PN; x++) { const X = x - 48, Y = y - 54; let v = 235; const head = X * X / 900 + Y * Y / 730 < 1, ear = (sx => { const ex = X * sx - 22; return Y < -10 && Y > -44 + Math.abs(ex + 2) * 2.2; }); if (head || ear(1) || ear(-1)) v = 40; if (((X - 11) ** 2) / 26 + ((Y + 2) ** 2) / 46 < 1 || ((X + 11) ** 2) / 26 + ((Y + 2) ** 2) / 46 < 1) v = 200; if (X * X / 14 + (Y - 11) ** 2 / 7 < 1) v = 160; if (y > 87) v = 120; P[y * PN + x] = v; } return P; })();
  add('cfmode', (el, t, api) => {
    let m = 'moto', u = 0; const view = h('div'), c = h('canvas', { width: PN, height: PN, style: 'width:min(100%,300px);image-rendering:pixelated;display:block;margin:auto;border-radius:8px', role: 'img', 'aria-label': t('aria') }), info = h('div'), memo = {}; view.append(c, info); el.append(pick([['moto', t('moto')], ['ecb', t('hitotsuzutsu')], ['ctr', t('bangou')]], m, v => { m = v; u = 1; draw(); }).el, view);
    const make = k => memo[k] ??= (() => { if (k === 'moto') return PIC; const O = new Uint8Array(PN * PN); for (let i = 0; i < PN * PN; i += 16) { if (k === 'ecb') O.set(enc(PIC.subarray(i, i + 16), WK), i); else { const n = i / 16, S = enc([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 0, 0, n >> 8, n & 255], WK); for (let j = 0; j < 16; j++) O[i + j] = PIC[i + j] ^ S[j]; } } return O; })();
    function draw() {
      const O = make(m), x = c.getContext && c.getContext('2d'); if (x && x.createImageData) { const im = x.createImageData(PN, PN); if (im && im.data) { O.forEach((v, i) => { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }); x.putImageData(im, 0, 0); } } const S = new Set(); for (let i = 0; i < PN * PN; i += 16) S.add(O.subarray(i, i + 16).join()); const tot = PN * PN / 16; info.replaceChildren(h('div', { class: 'read' }, rd(t('shurui'), t('kumi', { n: S.size, m: tot }), m === 'ecb' ? 'bad' : m === 'ctr' ? 'ok' : '')), msg(t('s_' + m))); view.dataset.v = [m, S.size, tot].join(); if (!u) return; if (m === 'ecb') api.done(0); if (m === 'ctr') api.done(1);
    }
    draw();
  });

  add('cfflip', (el, t, api) => {
    const T = 'PAY  100 YEN OK.', B = Array.from(T, c => c.charCodeAt(0)), S = enc([9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 0, 0, 0, 1], WK), C0 = B.map((v, i) => v ^ S[i]); let C = C0.slice(), pos = 5, tag = 0, u = 0; const view = h('div'); el.append(h('div', { class: 'row' }, pick([['a', t('nashi')], ['b', t('ari')]], 'a', v => { tag = v === 'b' ? 1 : 0; u = 1; draw(); }).el), view); const mac = z => { let p = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7]; p = enc(p.map((v, i) => v ^ z[i]), WK); return p.slice(0, 4).map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(); }, T0 = mac(C0);
    function draw() {
      const P = C.map((v, i) => v ^ S[i]), g = svg(480, 142, { 'data-fit': 1, 'aria-label': t('aria') }), row = (y, A, f) => A.forEach((v, i) => { const ch = C[i] !== C0[i], x = 8 + i * 29; g.append(s('rect', { x, y, width: 27, height: 32, rx: 4, class: ch ? 'fr' : 'fs', opacity: ch ? .7 : .2 }), txt(x + 13.5, y + 21, f(v), 'm s mono')); if (y < 60 && i === pos) g.append(s('rect', { x: x - 1, y: y - 1, width: 29, height: 34, rx: 5, class: 'lna', style: 'fill:none;stroke-width:3' })); }); g.append(txt(8, 16, t('ango'), 's'), txt(8, 88, t('hodoita'), 's')); row(24, C, v => v.toString(16).toUpperCase().padStart(2, '0')); row(96, P, v => v > 31 && v < 127 ? String.fromCharCode(v) : '?');
      const chg = C.some((v, i) => v !== C0[i]), stop = tag && chg, amt = P.map(v => String.fromCharCode(v)).join('').slice(4, 8).trim(); view.replaceChildren(g, slider(t('basho'), 0, 15, 1, pos, v => t('banme', { n: +v + 1 }), v => { pos = +v; u = 1; draw(); }).el, h('div', { class: 'row' }, ...[1, 2, 4, 8].map(b => btn(t('kaeru', { n: b }), () => { C[pos] ^= b; u = 1; draw(); })), btn(t('modosu'), () => { C = C0.slice(); u = 1; draw(); })), h('div', { class: 'read' }, ...(tag ? [rd(t('shirushi'), `${T0} / ${mac(C)}`, stop ? 'bad' : 'ok')] : []), rd(t('uketori'), t(stop ? 'suteru' : 'shinjiru'), stop ? 'ok' : chg ? 'bad' : '')), msg(t(stop ? 's_bareta' : !chg ? 's0' : /^\d+$/.test(amt) && +amt > 100 ? 's_kane' : 's_kawatta'))); view.dataset.v = [tag, pos, P.map(v => String.fromCharCode(v)).join('').replace(/,/g, '_'), stop ? 1 : 0].join(); if (!u) return; if (!tag && /^\d+$/.test(amt) && +amt >= 900) api.done(0); if (stop) api.done(1);
    }
    draw();
  });
})();
