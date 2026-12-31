/* 技術の紹介「着陸の順番を、どう決めるか」 */
(() => {
  const { add, h, s, svg, txt, line, slider, pick } = window.CS;
  const rd = (k, v, c) => h('div', {}, h('span', {}, k), h('b', { class: c || '' }, v)), msg = m => h('p', { class: 'msg', 'aria-live': 'polite', style: 'min-height:4.4em' }, m);
  const KURAS = ['大', '中', '小'], AIDA = { 大大: 1.5, 大中: 2.5, 大小: 3.5, 中大: 1.0, 中中: 1.5, 中小: 2.5, 小大: 1.0, 小中: 1.0, 小小: 1.5 };
  const R = ['大', '小', '大', '中', '小', '大', '中', '小', '中', '大', '小', '中'], N = R.length;
  const kakaru = j => j.slice(1).reduce((a, k, i) => a + AIDA[j[i] + k], 0);
  const pc = m => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
  function saiteki(k) {
    const memo = new Map();
    const go = (mask, last) => {
      const pos = pc(mask); if (pos === N) return { t: 0, seq: [] };
      const key = mask * 4 + (last ? KURAS.indexOf(last) + 1 : 0); if (memo.has(key)) return memo.get(key);
      let best = { t: 1e9, seq: [] };
      for (let i = 0; i < N; i++) { if (mask & (1 << i)) continue; if (Math.abs(i - pos) > k) continue;
        const w = last ? AIDA[last + R[i]] : 0, sub = go(mask | (1 << i), R[i]);
        if (w + sub.t < best.t) best = { t: w + sub.t, seq: [i, ...sub.seq] }; }
      memo.set(key, best); return best;
    };
    return go(0, null);
  }
  function timeline(t, seq) {
    const g = svg(480, 110, { 'data-fit': 1, 'aria-label': t('aria') }), zen = kakaru(seq.map(i => R[i])), SC = 420 / Math.max(22, zen);
    let x = 24, prev = null;
    seq.forEach((i, n) => { const k = R[i]; if (prev) x += AIDA[prev + k] * SC;
      g.append(s('rect', { x: x - 7, y: 30, width: 14, height: 24, rx: 2, class: k === '大' ? 'fa' : k === '中' ? 'fb' : 'fg' }), txt(x, 47, k, 'm s inv'), txt(x, 70, i + 1, 'm s'));
      prev = k; });
    g.append(line(24, 86, 456, 86, 'ln'), txt(24, 104, '0' + t('fun'), 's'), txt(456, 104, Math.round(zen) + t('fun'), 'e s'), txt(24, 18, t('jun'), 's'));
    return g;
  }
  add('aseqrun', (el, t, api) => {
    let mode = 'kita', u = 0; const view = h('div');
    const kita = [...Array(N).keys()], matome = [...kita].sort((a, b) => KURAS.indexOf(R[a]) - KURAS.indexOf(R[b])), best = saiteki(N).seq;
    el.append(h('div', { class: 'row' }, pick([['kita', t('kita')], ['matome', t('matome')], ['saitan', t('saitan')]], mode, v => { mode = v; u = 1; draw(); }).el), view);
    function draw() {
      const seq = mode === 'kita' ? kita : mode === 'matome' ? matome : best, zen = kakaru(seq.map(i => R[i]));
      const zure = Math.max(...seq.map((i, n) => n - i));
      view.replaceChildren(timeline(t, seq), h('div', { class: 'read' }, rd(t('zenbu'), zen.toFixed(1) + t('fun'), zen < 17 ? 'ok' : 'bad'), rd(t('zure'), zure + t('banme'), zure > 4 ? 'bad' : 'ok')),
        msg(t(mode === 'kita' ? 's_kita' : mode === 'matome' ? 's_matome' : 's_saitan')));
      view.dataset.v = [mode, zen.toFixed(1), zure].join(); if (!u) return;
      if (mode === 'matome' || mode === 'saitan') api.done(0); if (mode === 'saitan') api.done(1);
    }
    draw();
  });

  add('asepmat', (el, t, api) => {
    let mae = '大', ato = '小', u = 0; const view = h('div'), mita = new Set(['大小']);
    el.append(h('div', { class: 'row' }, pick(KURAS.map(k => [k, t('mae') + k]), mae, v => { mae = v; u = 1; mita.add(mae + ato); draw(); }).el),
      h('div', { class: 'row' }, pick(KURAS.map(k => [k, t('ato') + k]), ato, v => { ato = v; u = 1; mita.add(mae + ato); draw(); }).el), view);
    function draw() {
      const g = AIDA[mae + ato], v = svg(480, 120, { 'data-fit': 1, 'aria-label': t('aria') }), W = g / 3.5 * 300;
      v.append(s('rect', { x: 30, y: 40, width: 26, height: 26, rx: 3, class: 'fa' }), txt(43, 58, mae, 'm s inv'), txt(43, 84, t('maeki'), 'm s'),
        s('rect', { x: 70 + W, y: 40, width: 26, height: 26, rx: 3, class: 'fg' }), txt(83 + W, 58, ato, 'm s inv'), txt(83 + W, 84, t('atoki'), 'm s'),
        line(58, 53, 68 + W, 53, 'lna', { style: 'stroke-dasharray:3 3' }), txt((58 + 68 + W) / 2, 32, g + t('fun'), 'm s ac'), txt(30, 110, t('setsumei'), 's'));
      view.replaceChildren(v, h('div', { class: 'read' }, rd(t('hitsuyou'), g + t('fun'), g >= 3 ? 'bad' : 'ok'), rd(t('mitakazu'), mita.size + '/9')),
        msg(t(g >= 3 ? 's_nagai' : g <= 1 ? 's_mijikai' : s_futsuu())));
      function s_futsuu() { return 's_futsuu'; }
      view.dataset.v = [mae, ato, g].join(); if (!u) return;
      if (mita.has('大小')) api.done(0); if (mita.size >= 5) api.done(1);
    }
    draw();
  });

  add('aseqshift', (el, t, api) => {
    let k = 0, u = 0; const view = h('div'), cache = {};
    const get = q => cache[q] || (cache[q] = saiteki(q));
    el.append(slider(t('ugokaseru'), 0, 6, 1, 0, v => v + t('banme'), v => { k = +v; u = 1; draw(); }).el, view);
    function draw() {
      const r = get(k), zen = r.t, zure = Math.max(...r.seq.map((i, n) => n - i));
      const g = svg(480, 130, { 'data-fit': 1, 'aria-label': t('aria') }), X = q => 40 + q / 6 * 400, Y = v => 104 - (v - 15) / 8 * 76;
      let d = ''; for (let q = 0; q <= 6; q++) { const v = get(q).t; d += (d ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Y(v).toFixed(1); g.append(s('circle', { cx: X(q), cy: Y(v), r: q === k ? 6 : 3, class: q === k ? 'fa' : 'fb' })); }
      g.append(s('path', { d, class: 'lnb', style: 'fill:none;stroke-width:2' }), line(40, 108, 450, 108, 'ln'), txt(40, 126, '0', 's'), txt(450, 126, '6', 'e s'), txt(40, 16, t('tate'), 's'));
      view.replaceChildren(g, h('div', { class: 'read' }, rd(t('zenbu'), zen.toFixed(1) + t('fun'), zen < 17 ? 'ok' : 'bad'), rd(t('zure'), zure + t('banme'), zure > 4 ? 'bad' : 'ok')),
        msg(t(k === 0 ? 's_zero' : zen <= 16.5 ? 's_juubun' : 's_tochuu')));
      view.dataset.v = [k, zen.toFixed(1), zure].join(); if (!u) return;
      if (k >= 2 && zen <= 16.5) api.done(0); if (k >= 4) api.done(1);
    }
    draw();
  });
})();
