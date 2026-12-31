/* 講座「1台の中に、何台も：仮想マシン」 */
(() => {
  const { add, h, s, svg, txt, line, path, arrow, slider, pick, btn } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);

  add('vmtrap', (el, t, api) => {
    const PR = ['tasu', 'kinsi', 'tasu', 'mukou', 'kiru']; let m = 'nasi', i = 0, real, me, on, B, log, end; const view = h('div'), seen = {};
    el.append(h('div', { class: 'row' }, pick(['nasi', 'miharu', 'damaru'].map(x => [x, t(x)]), m, v => { m = v; reset(); }).el), view);
    function reset() { i = 0; real = 1; me = 1; on = 1; B = 'ugoku'; log = 's_mada'; end = 0; draw(); }
    function step() {
      if (end || i >= PR.length) return; const op = PR[i++]; if (op === 'tasu') log = 's_tasu'; if (op === 'kinsi') { if (m === 'nasi') { real = 0; me = 0; B = 'mati'; log = 's_kinsi0'; } if (m === 'miharu') { me = 0; log = 's_kinsi1'; } if (m === 'damaru') { log = 's_kinsi2'; } } if (op === 'mukou') { if (m === 'nasi') { real = 1; me = 1; B = 'ugoku'; log = 's_mukou0'; } if (m === 'miharu') { me = 1; log = 's_mukou1'; } if (m === 'damaru') log = 's_mukou2'; }
      if (op === 'kiru') { end = 1; if (m === 'nasi') { on = 0; B = 'kieta'; log = 's_kiru0'; api.done(0); } else { me = -1; log = m === 'miharu' ? 's_kiru1' : 's_kiru2'; if (m === 'miharu') api.done(1); if (m === 'damaru') api.done(2); } } draw();
    }
    function draw() {
      const g = svg(480, 236, { 'data-fit': 1, 'aria-label': t('aria') }); g.append(s('rect', { x: 8, y: 8, width: 250, height: 134, rx: 8, class: 'bx' }), txt(18, 26, 'A', 'b')); PR.forEach((p, k) => { const cur = k === i - 1; g.append(s('rect', { x: 36, y: 14 + k * 25, width: 212, height: 21, rx: 5, class: cur ? 'bxa' : k < i ? 'bxs' : 'bx' }), txt(46, 29 + k * 25, t(p), 's')); }); g.append(s('rect', { x: 270, y: 8, width: 202, height: 134, rx: 8, class: B === 'ugoku' ? 'bxg' : 'bxr' }), txt(280, 26, 'B', 'b'), txt(371, 82, t(B), 'm b')); if (m !== 'nasi') g.append(s('rect', { x: 8, y: 150, width: 464, height: 32, rx: 8, class: 'bxb' }), txt(240, 171, t('mihari'), 'm b')); g.append(s('rect', { x: 8, y: 190, width: 464, height: 40, rx: 8, class: on ? 'bxs' : 'bxr' }), txt(240, 215, t('honmono') + '：' + t(!on ? 'off' : real ? 'uke' : 'uketuke'), 'm b'));
      view.replaceChildren(g, h('div', { class: 'row' }, btn(t('tugi'), step, 'pri'), btn(t('hajime'), reset)), h('div', { class: 'read' }, rd(t('amieru'), t(me === -1 ? 'off' : me ? 'uke' : 'uketuke')), rd(t('honto'), t(!on ? 'off' : real ? 'uke' : 'uketuke'), on && real ? 'ok' : 'bad')), msg(t(log))); view.dataset.v = [m, i, real, me, on, B].join();
    }
    reset();
  });

  add('vmmap', (el, t, api) => {
    /* アプリの番地 → VMの番地 → 本物の番地 */
    const G = { A: [2, 0, 3], B: [2, 1, 0] }, H = { A: [5, 7, 1, 4], B: [6, 2, 0, 3] }, Hs = { A: [5, 7, 1, 4], B: [6, 2, 1, 3] }; let v = 'A', p = 0, sh = 0; const view = h('div'), seen = {}; el.append(h('div', { class: 'row' }, pick([['A', 'A'], ['B', 'B']], v, x => { v = x; draw(1); }).el, h('span', { class: 'lbl' }, t('appno')), pick([[0, '0'], [1, '1'], [2, '2']], 0, x => { p = +x; draw(1); }).el), h('div', { class: 'row' }, pick([[0, t('betu')], [1, t('kyoyu')]], 0, x => { sh = +x; draw(1); }).el), view);
    function draw(u) {
      const M = sh ? Hs : H, gp = G[v][p], hp = M[v][gp], g = svg(480, 262, { 'data-fit': 1, 'aria-label': t('aria') }), bx = (x, y, w, c, a) => g.append(s('rect', { x, y, width: w, height: 24, rx: 4, class: c }), txt(x + w / 2, y + 17, a, 'm s')); g.append(txt(10, 14, t('c1'), 's'), txt(170, 14, t('c2') + v, 's'), txt(340, 14, t('c3'), 's')); const y1 = k => 60 + k * 34, y2 = k => 40 + k * 34, y3 = k => 24 + k * 29; g.append(line(100, y1(p) + 12, 172, y2(gp) + 12, 'lna', { 'stroke-width': 3 }), line(262, y2(gp) + 12, 342, y3(hp) + 12, 'lng', { 'stroke-width': 3 })); for (let k = 0; k < 3; k++) bx(10, y1(k), 90, k === p ? 'bxa' : 'bx', t('no', { n: k })); for (let k = 0; k < 4; k++) bx(172, y2(k), 90, k === gp ? 'bxa' : 'bx', t('no', { n: k })); const own = Array(8).fill(''); for (const q of ['A', 'B']) M[q].forEach((x, k) => { own[x] += q + k + ' '; }); let used = 0; for (let k = 0; k < 8; k++) { if (own[k]) used++; bx(342, y3(k), 128, k === hp ? 'bxg' : own[k] ? 'bxb' : 'bxs', t('no', { n: k }) + (own[k] ? '（' + own[k].trim() + '）' : '')); }
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('miti'), p + ' → ' + gp + ' → ' + hp), rd(t('tukatta'), t('mai', { n: used }))), msg(t(sh ? 's_kyoyu' : 's_betu'))); view.dataset.v = [v, p, sh, gp, hp, used].join(); if (!u) return; seen[v + p] = 1; if (seen.A0 && seen.B0) api.done(0); if (sh) api.done(1);
    }
    draw();
  });

  add('vmmove', (el, t, api) => {
    /* 10Gbps＝毎秒1.25GB。書きかえがへるまで、送り直す */
    const D = [10, 20, 50, 100, 200, 400, 700, 1000, 1200, 1500, 2000]; let gb = 8, k = 3, how = 1; const view = h('div'); el.append(slider(t('memori'), 1, 64, 1, gb, x => x + 'GB', x => { gb = +x; draw(1); }).el, slider(t('kaki'), 0, 10, 1, k, x => t('mbs', { n: D[x].toLocaleString() }), x => { k = +x; draw(1); }).el, h('div', { class: 'row' }, pick([[0, t('tomete')], [1, t('ugokasi')]], how, x => { how = +x; draw(1); }).el), view);
    function draw(u) {
      const BW = 1250, d = D[k], R = []; let left = gb * 1024, tot = 0; const lim = 10; if (how) { while (R.length < lim && left > 8) { const T = left / BW; R.push([left, T]); tot += T; const nx = Math.min(gb * 1024 * .6, d * T); if (nx >= left * .98) { left = nx; break; } left = nx; } } const down = left / BW + .03; tot += down; const g = svg(480, 190, { 'data-fit': 1, 'aria-label': t('aria') }), W = 430 / tot; let x = 40; R.forEach(([mb, T], i) => { const w = T * W; g.append(s('rect', { x, y: 34, width: Math.max(.6, w - .6), height: 44, class: 'bxb' })); if (w > 40) g.append(txt(x + w / 2, 28, t('kaime', { n: i + 1 }), 'm s'), txt(x + w / 2, 61, mb >= 1024 ? (mb / 1024).toFixed(1) + 'GB' : Math.round(mb) + 'MB', 'm s')); x += w; }); g.append(s('rect', { x, y: 34, width: Math.max(2.5, down * W), height: 44, class: 'fr' }), txt(40, 100, t('ao'), 's'), txt(40, 118, t('aka'), 's'), line(40, 140, 470, 140, 'ln'), txt(40, 158, '0', 's'), txt(470, 158, t('byo', { n: tot.toFixed(1) }), 'e s'));
      const fm = v => v < 1 ? t('ms', { n: Math.round(v * 1000) }) : t('byo', { n: v.toFixed(1) }), st = !how ? 'tomete' : down < .1 ? 'yoi' : down > 1 ? 'dame' : 'maa'; view.replaceChildren(g, h('div', { class: 'read' }, rd(t('tomaru'), fm(down), down < .1 ? 'ok' : down > 1 ? 'bad' : ''), rd(t('zentai'), fm(tot)), rd(t('kai'), t('kaisu', { n: R.length + 1 }))), msg(t('s_' + st))); view.dataset.v = [gb, d, how, down.toFixed(3), tot.toFixed(2), R.length].join(); if (!u) return; if (how && down < .1 && gb >= 16) api.done(0); if (how && down > 1) api.done(1);
    }
    draw();
  });
})();
