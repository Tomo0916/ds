/* 講座：1回だけ、確かに届ける */
(() => {
  const { h, s, svg, txt, line, path, btn, slider, pick, rng, box, arrow } = window.CS;
  const read = (a, b) => h('div', { class: 'read' }, h('span', {}, a), h('b', {}, b));

  /* 1. 返事が来ない */
  window.CS.add('oncepay', (el, t, api) => {
    let key = false, st, log, paid, know, R = rng(Date.now() % 88883), kind, saw = new Set(), had = false; const view = h('div');
    function send() { if (st === 'end') return; const again = log.length > 0; if (!again) kind = Math.floor(R() * 2); const lost = again ? -1 : kind; if (lost !== 0) { if (!(key && paid)) paid++; } log.push([lost, again && key && paid === 1 && kind === 1]); if (again) { st = 'end'; know = true; if (paid === 2) { had = true; api.done(0); } if (key && paid === 1) { saw.add(kind); if (saw.size === 2) api.done(1); } } else st = 'wait'; draw(); }
    function reset() { st = 'start'; log = []; paid = 0; know = false; kind = -1; draw(); }
    function giveup() { if (st !== 'wait') return; st = 'end'; know = false; draw(); }
    function draw() {
      const v = svg(480, 210, { 'aria-label': t('aria'), 'data-fit': 1 }); v.append(txt(60, 18, t('sumaho'), 'm b'), txt(420, 18, t('mise'), 'm b'), line(60, 26, 60, 200, 'ln'), line(420, 26, 420, 200, 'ln'));
      log.forEach(([lost, dup], i) => { const y = 44 + i * 78, open = st === 'end'; const L = open ? lost : -2; const go = (y1, x1, x2, cut, name, cls) => { v.append(line(x1, y1, cut ? (x1 + x2) / 2 : x2, y1 + (cut ? 7 : 14), cls)); if (cut) v.append(txt((x1 + x2) / 2, y1 + 13, '×', 'm b xl')); else v.append(s('circle', { cx: x2, cy: y1 + 14, r: 4, class: cls === 'lna' ? 'fa' : 'fg' })); v.append(txt((x1 + x2) / 2, y1 - 4, name, 'm s')); };
        go(y, 60, 420, L === 0, t(key ? 'okuru2' : 'okuru'), 'lna'); if (L === -2) { v.append(txt(240, y + 46, t('nazo'), 'm b')); return; } if (L !== 0) { v.append(txt(412, y + 30, dup ? t('sumi') : t('haratta'), 'e s b')); go(y + 38, 420, 60, L === 1, t('henji'), 'lng'); } });
      view.replaceChildren(v, h('div', { class: 'row' }, st === 'start' ? btn(t('harau'), send, 'main') : st === 'wait' ? h('span', {}, btn(t('mouichido'), send, 'main'), btn(t('yameru'), giveup)) : btn(t('tsugi'), reset, 'main')), h('p', { class: 'msg' }, st === 'start' ? t('s0') : st === 'wait' ? t('s_wait') : paid === 2 ? t('s_two') : paid === 0 ? t('s_zero') : know ? (key ? t('s_key') : t('s_luck')) : t('s_quit')));
    }
    el.append(pick([['0', t('nashi')], ['1', t('ari')]], '0', v => { key = v === '1'; reset(); }).el, view); reset();
  });

  /* 2. いつ、消すか */
  window.CS.add('onceack', (el, t, api) => {
    let m = 'saki', p = 20, seed = 5; const view = h('div'), N = 60;
    function draw(u) {
      const R = rng(seed), out = []; for (let i = 0; i < N; i++) { if (m === 'saki') out.push(R() < p / 100 ? 0 : 1); else { let done = 0, k = 0; for (;;) { k++; if (m === 'ato') done++; else done = 1; if (R() >= p / 100 || k > 8) break; } out.push(done); } }
      const v = svg(480, 190, { 'aria-label': t('aria'), 'data-fit': 1 }), c = [0, 0, 0]; out.forEach((n, i) => { c[Math.min(2, n)]++; const x = 14 + i % 15 * 30.5, y = 10 + (i / 15 | 0) * 44; v.append(s('rect', { x, y, width: 27, height: 38, rx: 4, class: n === 0 ? 'fs' : n === 1 ? 'fg' : 'fa', opacity: n === 0 ? .35 : .75 }), txt(x + 13.5, y + 25, n, 'm b')); });
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('kieta'), t('ken', { n: c[0] })), read(t('nido'), t('ken', { n: c[2] })), read(t('chodo'), t('ken', { n: c[1] }))), h('p', { class: 'msg' }, p === 0 ? t('s_none') : m === 'saki' ? t('s_saki') : m === 'ato' ? t('s_ato') : t('s_ban')));
      if (u && p >= 10) { if (m === 'saki' && c[0]) sawA = true; if (m === 'ato' && c[2]) sawB = true; if (sawA && sawB) api.done(0); if (m === 'ban' && p >= 30) api.done(1); }
    }
    let sawA = false, sawB = false;
    el.append(pick([['saki', t('saki')], ['ato', t('ato')], ['ban', t('ban')]], 'saki', v => { m = v; draw(1); }).el, slider(t('taoreru'), 0, 50, 5, p, v => v + '%', v => { p = v; draw(1); }).el, h('div', { class: 'row' }, btn(t('mata'), () => { seed++; draw(1); })), view); draw();
  });

  /* 3. いっせいに、送り直す */
  window.CS.add('onceretry', (el, t, api) => {
    let m = 'sugu', C = 200; const view = h('div'), T = 120, CAP = 12;
    function draw(u) {
      const R = rng(9), next = Array(C).fill(0).map(() => Math.floor(R() * 3)), k = Array(C).fill(0), ok = Array(C).fill(-1), load = Array(T).fill(0), good = Array(T).fill(0); let tot = 0;
      for (let s0 = 0; s0 < T; s0++) { const a = []; for (let i = 0; i < C; i++) if (ok[i] < 0 && next[i] === s0) a.push(i); load[s0] = a.length; tot += a.length; const down = s0 < 6, cap = down ? 0 : Math.max(0, Math.round(CAP * Math.min(1, 40 / Math.max(1, a.length)) ** 1.5)); a.sort(() => R() - .5).forEach((i, j) => { if (j < cap) { ok[i] = s0; good[s0]++; } else { k[i]++; const w = m === 'sugu' ? 1 : m === 'bai' ? 2 ** Math.min(6, k[i]) : 1 + Math.floor(R() * 2 ** Math.min(6, k[i] + 1)); next[i] = s0 + w; } }); }
      const left = ok.filter(q => q < 0).length, last = Math.max(...ok), v = svg(480, 210, { 'aria-label': t('aria'), 'data-fit': 1 }), X = q => 40 + q / T * 430, Y = q => 176 - Math.min(q, 200) / 200 * 156; for (const q of [0, 100, 200]) v.append(line(40, Y(q), 470, Y(q), 'lns'), txt(36, Y(q) + 4, q, 'e s')); v.append(s('rect', { x: X(0), y: 20, width: X(6) - X(0), height: 156, class: 'fr', opacity: .18 })); load.forEach((q, i) => { if (q) v.append(s('rect', { x: X(i), y: Y(q), width: 3, height: 176 - Y(q), class: 'fa', opacity: .8 }), s('rect', { x: X(i), y: Y(good[i]), width: 3, height: 176 - Y(good[i]), class: 'fg' })); }); [0, 30, 60, 90, 120].forEach(q => v.append(txt(X(q), 196, t('byo', { n: q }), (q === 120 ? 'e' : 'm') + ' s')));
      view.replaceChildren(v, h('div', { class: 'reads' }, read(t('zenin'), left ? t('mada', { n: left }) : t('byo', { n: last })), read(t('nobe'), t('kai', { n: tot }))), h('p', { class: 'msg' }, m === 'sugu' ? t('s_sugu') : m === 'bai' ? t('s_bai') : t('s_bara')));
      if (u) { if (m === 'sugu' && left) api.done(0); if (m === 'bara' && !left) api.done(1); }
    }
    el.append(pick([['sugu', t('sugu')], ['bai', t('bai')], ['bara', t('bara')]], 'sugu', v => { m = v; draw(1); }).el, slider(t('ninzu'), 50, 300, 50, C, v => t('nin', { n: v }), v => { C = v; draw(1); }).el, view); draw();
  });
})();
