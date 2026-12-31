/* 講座「論理パズルにして、機械に解かせる」（SATソルバー） */
(() => {
  const { add, h, s, svg, txt, line, slider, pick, btn, rng } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = (m, c) => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, c ? h('b', { class: c }, m) : m), row = (l, ...x) => h('div', { class: 'row' }, h('span', { class: 'lbl' }, l), ...x);

  add('partylogic', (el, t, api) => {
    /* 節：正の数=来る、負の数=来ない（1〜4） */
    const N = ['a', 'b', 'c', 'd'], P = [[[1, 2], [-1, 3], [-3, -2], [2, 4], [-4, -3, 1]], [[1, 2], [-1, 3], [-3, -2], [-1, 4], [-4, -3], [-2, 1]]], v = [false, false, false, false]; let q = 0, claim = false; const view = h('div'), sw = h('div', { class: 'row' }); el.append(row(t('q'), pick([[0, t('q0')], [1, t('q1')]], 0, x => { q = x; claim = false; draw(1); }).el), sw, view);
    const sat = (C, w) => C.every(c => c.some(l => l > 0 ? w[l - 1] : !w[-l - 1])), all = C => { let n = 0; for (let m = 0; m < 16; m++) n += sat(C, [0, 1, 2, 3].map(i => m >> i & 1)); return n; };
    function draw(u) {
      sw.replaceChildren(...v.map((x, i) => { const b = btn(t('n' + N[i]) + '：' + t(x ? 'yes' : 'no'), () => { v[i] = !v[i]; claim = false; draw(1); sw.children[i].focus(); }, x ? 'on' : ''); b.setAttribute('aria-pressed', x); return b; }), btn(t('giveup'), () => { claim = true; draw(1); }));
      const C = P[q], g = svg(480, 20 + C.length * 40, { 'data-fit': 1, 'aria-label': t('aria') }); C.forEach((c, j) => { const ok = c.some(l => l > 0 ? v[l - 1] : !v[-l - 1]), y = 6 + j * 40; g.append(s('rect', { x: 4, y, width: 472, height: 34, rx: 8, class: ok ? 'bxg' : 'bxr' }), txt(18, y + 22, t('r' + (q ? 'b' : 'a') + j), 's'), txt(462, y + 22, t(ok ? 'ok' : 'ng'), 'e s b')); });
      const good = sat(C, v), n = all(C); view.replaceChildren(g, msg(claim ? t(n ? 'c0' : 'c1') : good ? t('done') : t('s0', { n: C.filter(c => !c.some(l => l > 0 ? v[l - 1] : !v[-l - 1])).length }), good || claim && !n ? 'ok' : claim ? 'ng' : '')); if (!u) return; if (good && q === 0) api.done(0); if (claim && !n) api.done(1);
    }
    draw();
  });

  add('unitchain', (el, t, api) => {
    /* 4×4の数独。1マス=「数nが入る」の4つのはい・いいえ。cand[c]=残っている数の集まり */
    const G = [[[0, 1], [6, 2], [9, 3]], [[0, 1], [5, 2], [10, 3], [15, 4]]], peers = [...Array(16)].map((_, c) => [...Array(16).keys()].filter(d => d !== c && ((c >> 2) === (d >> 2) || (c & 3) === (d & 3) || (c >> 3) * 2 + ((c & 3) >> 1) === (d >> 3) * 2 + ((d & 3) >> 1)))); let cand, how, hist, guess, back, sel = -1, g0 = 0; const view = h('div'), nums = h('div', { class: 'row' }), B = h('div', { class: 'row' }, btn(t('undo'), () => { if (!hist.length) return; const o = hist.pop(); cand = o.c; how = o.h; back++; draw(1); }), btn(t('re'), () => { init(); draw(1); })); el.append(row(t('q'), pick([[0, t('q0')], [1, t('q1')]], 0, v => { g0 = v; init(); draw(1); }).el), view, nums, B);
    const prop = () => { const st = [...Array(16).keys()].filter(c => cand[c].length === 1), dn = new Set(); while (st.length) { const c = st.pop(); if (dn.has(c)) continue; dn.add(c); for (const d of peers[c]) if (cand[d].includes(cand[c][0])) { cand[d] = cand[d].filter(x => x !== cand[c][0]); if (!cand[d].length) return false; if (cand[d].length === 1) { if (!how[d]) how[d] = 2; st.push(d); } } } return true; };
    function init() { cand = [...Array(16)].map(() => [1, 2, 3, 4]); how = Array(16).fill(0); hist = []; guess = back = 0; sel = -1; for (const [c, n] of G[g0]) { cand[c] = [n]; how[c] = 1; } prop(); } init();
    function put(n) { if (sel < 0 || cand[sel].length < 2) return; hist.push({ c: cand.map(x => [...x]), h: [...how] }); cand[sel] = [n]; how[sel] = 3; guess++; prop(); sel = -1; draw(1); }
    function draw(u) {
      const g = svg(480, 330, { 'aria-label': t('aria') }), bad = cand.some(c => !c.length), fin = !bad && cand.every(c => c.length === 1); for (let c = 0; c < 16; c++) { const x = 84 + (c & 3) * 78, y = 8 + (c >> 2) * 78, one = cand[c].length === 1, free = cand[c].length > 1 && !bad, a = { 'aria-label': t('cell', { r: (c >> 2) + 1, c: (c & 3) + 1, n: cand[c].join('・') || '×' }) }; if (free) Object.assign(a, { role: 'button', tabindex: 0, style: 'cursor:pointer' }); const e = s('g', a, s('rect', { x, y, width: 74, height: 74, rx: 6, class: !cand[c].length ? 'bxr' : c === sel ? 'bxa' : how[c] === 3 && one ? 'bxa' : how[c] === 2 && one ? 'bxg' : how[c] === 1 ? 'bxb' : 'bx' })); if (one) e.append(txt(x + 37, y + 48, cand[c][0], 'm l b mono')); else if (!cand[c].length) e.append(txt(x + 37, y + 48, '×', 'm l b')); else cand[c].forEach(n => e.append(txt(x + 20 + (n - 1) % 2 * 34, y + 30 + (n > 2 ? 28 : 0), n, 'm s mono'))); const go = () => { sel = c; draw(); }; if (free) { e.addEventListener('click', go); e.addEventListener('keydown', v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); go(); } }); } g.append(e); } g.append(line(238, 6, 238, 320, 'lna'), line(82, 162, 394, 162, 'lna'));
      const auto = how.filter((x, i) => x === 2 && cand[i].length === 1).length; nums.replaceChildren(...(sel >= 0 && cand[sel].length > 1 && !bad ? [h('span', { class: 'lbl' }, t('put')), ...cand[sel].map(n => btn(String(n), () => put(n)))] : [h('span', { class: 'lbl' }, t(bad || fin ? 'none' : 'choose'))])); B.children[0].disabled = !hist.length;
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('gs'), t('kai', { n: guess })), rd(t('au'), t('mass', { n: auto })), rd(t('bk'), t('kai', { n: back }))), msg(t(bad ? 'bad' : fin ? 'fin' : guess ? 's1' : 's0', { n: auto }), bad ? 'ng' : fin ? 'ok' : '')); if (!u) return; if (fin) api.done(0); if (bad) api.done(1);
    }
    draw();
  });

  /* 乱数の3-SATを、後戻り探索（先読みつき）で解く。決めた回数を返す */
  function solve(n, C) {
    let dec = 0; const val = new Int8Array(n + 1);
    const go = () => {
      const trail = [], undo = r => { for (const x of trail) val[x] = 0; return r; };
      for (let ch = true; ch;) { ch = false; for (const c of C) { let free = 0, cnt = 0, ok = false; for (const l of c) { const x = val[Math.abs(l)]; if (!x) { free = l; cnt++; } else if ((x > 0) === (l > 0)) { ok = true; break; } } if (ok) continue; if (!cnt) return undo(false); if (cnt === 1) { val[Math.abs(free)] = free > 0 ? 1 : -1; trail.push(Math.abs(free)); ch = true; } } }
      let b = null, bc = 9; for (const c of C) { let cnt = 0, f = 0, ok = false; for (const l of c) { const x = val[Math.abs(l)]; if (!x) { cnt++; f = l; } else if ((x > 0) === (l > 0)) { ok = true; break; } } if (!ok && cnt < bc) { bc = cnt; b = f; } } if (b === null) return true;
      const v = Math.abs(b), sg = b > 0 ? 1 : -1; for (const k of [sg, -sg]) { dec++; val[v] = k; if (go()) return true; val[v] = 0; } return undo(false);
    }; const ok = go(); return [ok, dec];
  }
  add('satphase', (el, t, api) => {
    const NV = 50, res = new Map(), view = h('div'), rt = [2, 2.5, 3, 3.5, 3.75, 4, 4.25, 4.5, 4.75, 5, 5.5, 6, 7], r = rng(41); let k = 0; el.append(slider(t('k'), 0, rt.length - 1, 1, 0, v => t('bai', { n: rt[v], m: Math.round(rt[v] * NV) }), v => { k = +v; draw(1); }).el, h('div', { class: 'row' }, btn(t('run'), () => { run(k); draw(1, 1); }), btn(t('all'), () => { rt.forEach((_, i) => res.has(i) || run(i)); draw(1, 1); })), view);
    function run(i) { let sat = 0; const d = []; for (let q = 0; q < 60; q++) { const C = []; for (let j = 0; j < Math.round(rt[i] * NV); j++) { const S = new Set(); while (S.size < 3) S.add(1 + Math.floor(r() * NV)); C.push([...S].map(x => r() < .5 ? x : -x)); } const [ok, n] = solve(NV, C); sat += ok; d.push(n); } res.set(i, { p: sat / 60, d: d.reduce((a, b) => a + b, 0) / 60 }); }
    function draw(u, ran) {
      const g = svg(480, 260, { 'aria-label': t('aria') }), X = q => 40 + (q - 2) * 80, mx = Math.max(10, ...[...res.values()].map(o => o.d)), Y = p => 214 - p * 180, Z = d => 214 - d / mx * 180; g.append(line(36, 214, 460, 214, 'ln'), txt(470, 250, t('xl'), 'e s'), txt(4, 16, t('l1'), 's'), txt(470, 16, t('l2', { n: Math.round(mx) }), 'e s')); for (const q of [2, 3, 4, 5, 6, 7]) g.append(txt(X(q), 232, q, 'm s')); g.append(line(X(rt[k]), 24, X(rt[k]), 214, 'dash')); const ks = [...res.keys()].sort((a, b) => a - b); for (let i = 1; i < ks.length; i++) { const a = ks[i - 1], b = ks[i]; if (b - a > 1) continue; g.append(line(X(rt[a]), Y(res.get(a).p), X(rt[b]), Y(res.get(b).p), 'lnb'), line(X(rt[a]), Z(res.get(a).d), X(rt[b]), Z(res.get(b).d), 'lna')); } for (const i of ks) g.append(s('circle', { cx: X(rt[i]), cy: Y(res.get(i).p), r: 5, class: 'fb' }), s('rect', { x: X(rt[i]) - 4.5, y: Z(res.get(i).d) - 4.5, width: 9, height: 9, class: 'fa' }));
      const o = res.get(k); view.replaceChildren(g, h('div', { class: 'read' }, rd(t('p'), o ? Math.round(o.p * 100) + '%' : '—'), rd(t('d'), o ? t('kai', { n: o.d.toFixed(1) }) : '—')), msg(t(!o ? 's0' : o.p > .93 ? 's1' : o.p < .07 ? 's3' : 's2'))); if (!u || !ran) return; if (o && o.p > .15 && o.p < .85) api.done(0); if (res.size >= rt.length) api.done(1);
    }
    draw();
  });
})();
