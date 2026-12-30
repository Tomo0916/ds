/* 技術の紹介「ゲームのAI」。三目並べは最後まで読み切り、四目並べはアルファ・ベータ法で決まった深さまで読む */
(() => {
  const { add, h, s, svg, txt, box, line, btn, pick, slider } = window.CS;
  const L3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], won = (b, p) => L3.find(l => l.every(i => b[i] === p));
  /* p の番のときの、p から見た結果（1 勝ち 0 引き分け −1 負け） */
  const memo = new Map(), solve = (b, p) => { const k = b.join('') + p; if (memo.has(k)) return memo.get(k); let v; if (won(b, 3 - p)) v = -1; else { const e = [...b.keys()].filter(i => !b[i]); v = e.length ? Math.max(...e.map(i => { b[i] = p; const x = -solve(b, 3 - p); b[i] = 0; return x; })) : 0; } memo.set(k, v); return v; };
  add('ttt', (el, t, api) => {
    let b, st, hint = false, bad = false; const g = h('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:330px;margin:10px 0', role: 'group', 'aria-label': t('aria') }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' });
    el.append(pick([[false, t('nohint')], [true, t('hint')]], false, v => { hint = v; draw(); }).el, g, h('div', { class: 'row' }, btn(t('new'), () => init(), 'sm')), msg);
    const init = () => { b = Array(9).fill(0); st = ''; bad = false; draw(); }, over = () => { st = won(b, 1) ? 'win' : won(b, 2) ? 'lose' : b.every(Boolean) ? 'draw' : ''; if (st === 'draw' && hint) api.done(0); if (st === 'lose' && bad) api.done(1); return st; };
    const val = i => { b[i] = 1; const v = -solve(b, 2); b[i] = 0; return v; };
    function go(i) { if (hint && val(i) < 0) bad = true; b[i] = 1; if (!over()) { const e = [...b.keys()].filter(k => !b[k]); let best = -2, m; const ord = [4, 0, 2, 6, 8, 1, 3, 5, 7].filter(k => e.includes(k)); for (const k of ord) { b[k] = 2; const v = won(b, 2) ? 2 : -solve(b, 1); b[k] = 0; if (v > best) { best = v; m = k; } } b[m] = 2; over(); } draw(); }
    function draw() {
      const wl = won(b, 1) || won(b, 2) || []; g.replaceChildren(...b.map((v, i) => { const e = hint && !v && !st ? val(i) : null; const x = h('button', { type: 'button', 'aria-label': t('cell', { n: i + 1 }) + (v ? '○×'[v - 1] : ''), style: `aspect-ratio:1;border-radius:14px;border:2px solid ${wl.includes(i) ? 'var(--acc)' : 'var(--line)'};background:${wl.includes(i) ? 'var(--accsoft)' : 'var(--card)'};cursor:pointer;font:700 ${v ? 46 : 17}px var(--mono);color:${v === 1 ? 'var(--acctext)' : v === 2 ? 'var(--blue)' : e === null ? 'var(--ink)' : e > 0 ? 'var(--ok)' : e < 0 ? 'var(--ng)' : 'var(--sub)'}`, onclick: () => go(i) }, v ? '○×'[v - 1] : e === null ? '' : t(e > 0 ? 'w' : e < 0 ? 'l' : 'd')); x.disabled = !!v || !!st; return x; }));
      msg.innerHTML = st ? `<b class="${st === 'win' ? 'ok' : st === 'lose' ? 'ng' : ''}">${t.html(st)}</b>` : t.html('turn') + (hint ? ' ' + t.html('hv') : '');
    }
    init();
  });

  add('mm', (el, t, api) => {
    const G = [[5, 3, 8], [2, 9, 6], [7, 4, 6]]; let mode = 1, ord, val, step, cut, seen, m, done; const view = h('div'), ask = h('div', { class: 'row' }), read = h('p', { class: 'lbl' }), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.5em' });
    el.append(pick([[1, t('m1')], [2, t('m2')]], 1, v => { mode = v; init([0, 1, 2]); }).el, view, ask, read, msg);
    function init(o) { ord = o || ord; val = [null, null, null, null]; step = 0; cut = new Set(); seen = new Set(); done = false; m = mode === 2 ? t.html('s0') : ''; draw(); }
    function one() { /* 次の葉を1つ調べる */
      for (let k = 0; k < 3; k++) { const c = ord[k], left = [0, 1, 2].filter(j => !seen.has(c * 3 + j) && !cut.has(c * 3 + j)); if (!left.length) continue; const j = left[0], v = G[c][j]; seen.add(c * 3 + j); const best = Math.max(-99, ...ord.slice(0, k).map(x => val[x]).filter(x => x !== null && x !== undefined)), mn = Math.min(...[0, 1, 2].filter(x => seen.has(c * 3 + x)).map(x => G[c][x]));
        if (mn <= best && left.length > 1) { left.slice(1).forEach(x => cut.add(c * 3 + x)); val[c] = null; m = t.html('s2', { v: mn, a: best }); } else if (left.length === 1) { if (mn > best) { val[c] = mn; m = t.html('s1', { v }) + ' ' + t.html('s3', { v: mn }); } else m = t.html('s1', { v }) + ' ' + t.html('s3', { v: mn }); } else m = t.html('s1', { v });
        if (k === 2 && left.length === 1 || (k === 2 && cut.has(c * 3 + left[left.length - 1]))) { val[3] = Math.max(...val.slice(0, 3).filter(x => x !== null)); done = true; m += `<br><b class="ok">${t.html('fin', { v: val[3], n: seen.size })}</b>`; api.done(1); if (ord[0] === 2) api.done(2); } return; }
    }
    function draw() {
      const g = svg(720, 300, { 'aria-label': t('aria') }), BX = i => 200 + i * 200, cur = mode === 1 ? (step < 3 ? step : step === 3 ? 3 : -1) : -1; g.append(txt(6, 22, t('me'), 's'), txt(6, 122, t('you'), 's'));
      const node = (x, y, v, on, r) => g.append(s('circle', { cx: x, cy: y, r: r || 24, class: 'bx' + (on ? ' bxa' : v !== null && v !== undefined ? ' bxb' : '') }), txt(x, y + 6, v === null || v === undefined ? '?' : v, 'm mono b'));
      for (let i = 0; i < 3; i++) { const c = ord[i]; const best = val[3] !== null && val[c] === val[3]; g.append(line(400, 50, BX(i), 118, 'ln' + (best ? ' lna' : ''))); for (let j = 0; j < 3; j++) { const id = c * 3 + j, x = BX(i) + (j - 1) * 60, off = cut.has(id), show = mode === 1 || seen.has(id); g.append(line(BX(i), 164, x, 226, off ? 'lns dash' : 'ln'), box(x - 24, 226, 48, 44, 'bx ' + (off ? 'bxs' : show ? '' : 'bxs')), txt(x, 254, off ? '✂' : show ? G[c][j] : '', 'm mono b' + (off ? ' s' : ''))); } node(BX(i), 142, val[c] === null && mode === 2 && [0, 1, 2].some(j => cut.has(c * 3 + j)) ? '✂' : val[c], cur === i); }
      node(400, 32, val[3], cur === 3); view.replaceChildren(g);
      if (mode === 1) { read.textContent = ''; const opts = cur < 0 ? [] : cur < 3 ? G[ord[cur]] : [0, 1, 2].map(i => val[ord[i]]); ask.replaceChildren(...(cur < 0 ? [btn(t('reset'), () => init(), 'sm')] : [...new Set(opts)].map(v => btn(`<span class="mono">${v}</span>`, () => { const a = cur < 3 ? Math.min(...opts) : Math.max(...opts); if (v !== a) { m = `<b class="ng">${t(cur < 3 ? 'ng1' : 'ng2')}</b>`; draw(); return; } if (cur < 3) val[ord[cur]] = v; else val[3] = v; step++; m = `<b class="ok">${t('ok')}</b>`; if (step === 4) { m += ' ' + t.html('end', { n: ord.findIndex(c => val[c] === v) + 1, v }); api.done(0); } draw(); })))); msg.innerHTML = (cur >= 0 ? t.html(cur < 3 ? 'q1' : 'q2') + '<br>' : '') + m; }
      else { read.textContent = `${t('cnt')}: ${seen.size} / 9`; const b = btn(t('next'), () => { one(); draw(); }, 'primary'); b.disabled = done; ask.replaceChildren(b, btn(t(ord[0] === 2 ? 'swap0' : 'swap'), () => init(ord[0] === 2 ? [0, 1, 2] : [2, 0, 1])), btn(t('reset'), () => init(), 'sm')); msg.innerHTML = m; }
    }
    init([0, 1, 2]);
  });

  /* 四目並べ：7列×6段。b[r * 7 + c]、r は下から */
  const W4 = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [a, b] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const l = [0, 1, 2, 3].map(k => [r + a * k, c + b * k]); if (l.every(([y, x]) => y >= 0 && y < 6 && x >= 0 && x < 7)) W4.push(l.map(([y, x]) => y * 7 + x)); }
  const CO = [3, 2, 4, 1, 5, 0, 6], win4 = (b, r, c, p) => { for (const [a, d] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { let n = 1; for (const q of [1, -1]) for (let k = 1; k < 4; k++) { const y = r + a * k * q, x = c + d * k * q; if (y < 0 || y > 5 || x < 0 || x > 6 || b[y * 7 + x] !== p) break; n++; } if (n >= 4) return true; } return false; };
  const PT = [0, 1, 6, 30], ev = (b, p) => { let v = 0; for (const l of W4) { let a = 0, o = 0; for (const i of l) { const x = b[i]; if (x === p) a++; else if (x) o++; } if (!o) v += PT[a] || 0; else if (!a) v -= PT[o] || 0; } return v; };
  function search(b, H, p, depth, cutOn) { let n = 0; const go = (p, d, al, be) => { n++; if (!d) return ev(b, p); let v = -1e9, any = false; for (const c of CO) { const r = H[c]; if (r > 5) continue; any = true; b[r * 7 + c] = p; H[c]++; const x = win4(b, r, c, p) ? (n++, 10000 + d) : -go(3 - p, d - 1, -be, -al); b[r * 7 + c] = 0; H[c]--; if (x > v) v = x; if (v > al) al = v; if (cutOn && al >= be) break; } return any ? v : 0; };
    const S = Array(7).fill(null); let best = -1e9, m = -1; for (const c of CO) { const r = H[c]; if (r > 5) continue; b[r * 7 + c] = p; H[c]++; const x = win4(b, r, c, p) ? (n++, 10000 + depth) : -go(3 - p, depth - 1, -1e9, 1e9); b[r * 7 + c] = 0; H[c]--; S[c] = x; if (x > best) { best = x; m = c; } } return { m, S, n, best }; }
  window.CS.four = { search, win4, ev };
  add('four', (el, t, api) => {
    let b, H, st, dep = 3, cutOn = true, res, last, minD; const view = h('div'), bar = h('div', { style: 'display:grid;grid-template-columns:repeat(7,1fr);gap:4px;max-width:430px' }), est = h('div'), msg = h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:3.5em' }), cmp = {};
    el.append(slider(t('dep'), 1, 6, 1, dep, v => t('dv', { n: v }), v => { dep = v; }).el, pick([[true, t('cut')], [false, t('nocut')]], true, v => { cutOn = v; }).el, bar, view, h('div', { class: 'row' }, btn(t('new'), () => init(), 'sm')), est, msg);
    function init() { b = new Int8Array(42); H = Array(7).fill(0); st = ''; res = null; last = -1; minD = 99; draw(); }
    const drop = (c, p) => { const r = H[c]++; b[r * 7 + c] = p; last = r * 7 + c; if (win4(b, r, c, p)) st = p === 1 ? 'win' : 'lose'; else if (H.every(x => x > 5)) st = 'draw'; };
    function go(c) { drop(c, 1); minD = Math.min(minD, dep); if (!st) { res = search(b, H, 2, dep, cutOn); drop(res.m, 2); if (dep === 5) { cmp[cutOn] = 1; if (cmp.true && cmp.false) api.done(2); } } if (st === 'win' && dep === 1) api.done(0); if (st && minD >= 5) api.done(1); draw(); }
    function draw() {
      const g = svg(430, 372, { 'aria-label': t('aria'), style: 'max-width:430px' }); g.append(s('rect', { x: 0, y: 0, width: 430, height: 372, rx: 14, class: 'fx' })); for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { const i = r * 7 + c, v = b[i]; g.append(s('circle', { cx: 32 + c * 61, cy: 340 - r * 61, r: 25, class: v === 1 ? 'fa' : v === 2 ? 'fb' : 'bx', style: v ? '' : 'stroke:none' })); if (i === last) g.append(s('circle', { cx: 32 + c * 61, cy: 340 - r * 61, r: 8, style: 'fill:var(--card)' })); }
      view.replaceChildren(g); bar.replaceChildren(...H.map((x, c) => { const k = btn('▼', () => go(c), 'sm'); k.setAttribute('aria-label', t('drop', { n: c + 1 })); k.style.cssText = 'padding:0;min-width:0;width:100%;justify-content:center;text-align:center'; k.disabled = !!st || x > 5; return k; }));
      est.replaceChildren(); if (res) { const cl = v => v > 9000 ? 1 : v < -9000 ? -1 : Math.max(-1, Math.min(1, v / 60)); est.append(h('p', { class: 'lbl', style: 'margin-bottom:4px' }, `${t('seen')}: `, h('b', { class: 'mono', style: 'color:var(--ink);font-size:18px' }, res.n.toLocaleString('en-US'))), h('p', { class: 'lbl', style: 'margin:0 0 4px' }, t('est')), h('div', { style: 'display:grid;grid-template-columns:repeat(7,1fr);gap:4px;max-width:430px' }, ...res.S.map(v => h('div', { class: 'mono', style: `height:26px;border-radius:6px;text-align:center;font-size:13px;line-height:26px;position:relative;overflow:hidden;background:var(--soft)` }, v === null ? '' : h('span', { style: `position:absolute;left:0;bottom:0;width:100%;height:${Math.round((cl(v) + 1) * 50)}%;background:var(--blue);opacity:.45` }), v === null ? '－' : h('span', { style: 'position:relative' }, v > 9000 ? '◎' : v < -9000 ? '×' : String(v).replace('-', '−')))))); }
      msg.innerHTML = st ? `<b class="${st === 'win' ? 'ok' : st === 'lose' ? 'ng' : ''}">${t.html(st)}</b>` : t.html('turn') + (res && res.best > 9000 ? ' ' + t.html('v1') : res && res.best < -9000 ? ' ' + t.html('v2') : '');
    }
    init();
  });
})();
